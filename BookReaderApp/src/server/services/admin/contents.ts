import "server-only";
import { randomBytes } from "node:crypto";
import { and, asc, desc, eq, ilike, max, or, sql } from "drizzle-orm";
import type { Db } from "@/server/db/client";
import { contentProgress, contents, contentSections, trackSteps, tracks } from "@/server/db/schema";
import type { ContentInput, SectionMediaInput } from "@/lib/admin-schemas";
import { readMinutes } from "@/lib/reading";
import { richTextToPlain, sanitizeRichDoc } from "@/lib/rich-text";
import { audit, type Tx } from "./audit";
import { AdminRuleError, isUniqueViolation, NotFoundError } from "./errors";
import { assertMediaKind } from "./media";
import { moveInGroup } from "./ordering";

const sectionCount = sql<number>`(select count(*) from ${contentSections} where ${contentSections.contentId} = "contents"."id")::int`;
const trackCount = sql<number>`(select count(*) from ${trackSteps} where ${trackSteps.contentId} = "contents"."id")::int`;
const completions = sql<number>`(select count(*) from ${contentProgress} where ${contentProgress.contentId} = "contents"."id" and ${contentProgress.completedAt} is not null)::int`;

export function newSlug(prefix: string) {
  return `${prefix}-${randomBytes(4).toString("hex")}`;
}

function contentValues(input: ContentInput) {
  return {
    kind: input.kind,
    title: input.title,
    subtitle: input.subtitle,
    author: input.author || null,
    excerpt: input.excerpt,
    level: input.level,
    coverMediaId: input.coverMediaId ?? null,
  };
}

async function writeOrSlugError<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (isUniqueViolation(err)) throw new AdminRuleError("این نشانی قبلاً استفاده شده است", "slug");
    throw err;
  }
}

export async function listContents(
  db: Db,
  opts: { q?: string; kind?: "article" | "book_summary"; status?: "draft" | "published" } = {},
) {
  const q = opts.q?.trim();
  return db
    .select({
      id: contents.id,
      slug: contents.slug,
      kind: contents.kind,
      title: contents.title,
      author: contents.author,
      coverMediaId: contents.coverMediaId,
      status: contents.status,
      readMinutes: contents.readMinutes,
      updatedAt: contents.updatedAt,
      sections: sectionCount,
      tracks: trackCount,
      completions,
    })
    .from(contents)
    .where(
      and(
        opts.kind ? eq(contents.kind, opts.kind) : undefined,
        opts.status ? eq(contents.status, opts.status) : undefined,
        q
          ? or(
              ilike(contents.title, `%${q}%`),
              ilike(contents.author, `%${q}%`),
              ilike(contents.slug, `%${q}%`),
            )
          : undefined,
      ),
    )
    .orderBy(desc(contents.updatedAt))
    .limit(200);
}

export async function getContentForEdit(db: Db, id: string) {
  const [content] = await db.select().from(contents).where(eq(contents.id, id));
  if (!content) return null;
  const [sections, inTracks] = await Promise.all([
    db
      .select({
        id: contentSections.id,
        position: contentSections.position,
        title: contentSections.title,
        words: sql<number>`coalesce(array_length(regexp_split_to_array(nullif(trim(${contentSections.bodyText}), ''), '\\s+'), 1), 0)`,
      })
      .from(contentSections)
      .where(eq(contentSections.contentId, id))
      .orderBy(asc(contentSections.position)),
    db
      .select({ id: tracks.id, title: tracks.title, kind: tracks.kind })
      .from(trackSteps)
      .innerJoin(tracks, eq(tracks.id, trackSteps.trackId))
      .where(eq(trackSteps.contentId, id))
      .orderBy(asc(tracks.kind), asc(tracks.position)),
  ]);
  return { content, sections, inTracks };
}

export async function createContent(db: Db, actorId: string, input: ContentInput) {
  const slug = input.slug || newSlug(input.kind === "article" ? "article" : "book");
  return writeOrSlugError(() =>
    db.transaction(async (tx) => {
      if (input.coverMediaId)
        await assertMediaKind(tx, input.coverMediaId, "image", "coverMediaId");
      const [row] = await tx
        .insert(contents)
        .values({ ...contentValues(input), slug })
        .returning({ id: contents.id });
      // Every content starts with one empty section to write in.
      await tx.insert(contentSections).values({
        contentId: row!.id,
        position: 1,
        title: input.kind === "article" ? "متن مقاله" : "ایده اصلی",
      });
      await audit(
        tx,
        actorId,
        "content.create",
        { type: "content", id: row!.id },
        { title: input.title },
      );
      return row!.id;
    }),
  );
}

export async function updateContent(db: Db, actorId: string, id: string, input: ContentInput) {
  await writeOrSlugError(() =>
    db.transaction(async (tx) => {
      const [current] = await tx
        .select({ slug: contents.slug })
        .from(contents)
        .where(eq(contents.id, id));
      if (!current) throw new NotFoundError();
      if (input.coverMediaId)
        await assertMediaKind(tx, input.coverMediaId, "image", "coverMediaId");
      await tx
        .update(contents)
        .set({ ...contentValues(input), slug: input.slug || current.slug })
        .where(eq(contents.id, id));
      await audit(tx, actorId, "content.update", { type: "content", id }, { title: input.title });
    }),
  );
}

/** Recomputes the reading time from all sections. */
async function refreshReadMinutes(tx: Tx, contentId: string) {
  const rows = await tx
    .select({ text: contentSections.bodyText })
    .from(contentSections)
    .where(eq(contentSections.contentId, contentId));
  await tx
    .update(contents)
    .set({ readMinutes: readMinutes(rows.map((r) => r.text).join(" ")) })
    .where(eq(contents.id, contentId));
}

export async function setContentStatus(
  db: Db,
  actorId: string,
  id: string,
  status: "draft" | "published",
) {
  await db.transaction(async (tx) => {
    const [content] = await tx.select().from(contents).where(eq(contents.id, id));
    if (!content) throw new NotFoundError();
    if (status === "published") {
      const [row] = await tx
        .select({
          total: sql<number>`count(*)::int`,
          empty: sql<number>`count(*) filter (where trim(${contentSections.bodyText}) = '')::int`,
        })
        .from(contentSections)
        .where(eq(contentSections.contentId, id));
      if (!row || row.total === 0) throw new AdminRuleError("برای انتشار، حداقل یک بخش لازم است");
      if (row.empty > 0)
        throw new AdminRuleError("همه بخش‌ها باید متن داشته باشند؛ بخش خالی را پر یا حذف کنید");
    }
    await tx
      .update(contents)
      .set({
        status,
        publishedAt:
          status === "published" ? (content.publishedAt ?? new Date()) : content.publishedAt,
      })
      .where(eq(contents.id, id));
    await audit(
      tx,
      actorId,
      status === "published" ? "content.publish" : "content.unpublish",
      {
        type: "content",
        id,
      },
      { title: content.title },
    );
  });
}

export async function deleteContent(db: Db, actorId: string, id: string) {
  await db.transaction(async (tx) => {
    const [row] = await tx
      .delete(contents)
      .where(eq(contents.id, id))
      .returning({ title: contents.title });
    if (!row) throw new NotFoundError();
    await audit(tx, actorId, "content.delete", { type: "content", id }, { title: row.title });
  });
}

// ---------------------------------------------------------------------------
// Sections
// ---------------------------------------------------------------------------

export async function addSection(db: Db, actorId: string, contentId: string, title: string) {
  return db.transaction(async (tx) => {
    const [content] = await tx
      .select({ id: contents.id })
      .from(contents)
      .where(eq(contents.id, contentId));
    if (!content) throw new NotFoundError();
    const [last] = await tx
      .select({ n: max(contentSections.position) })
      .from(contentSections)
      .where(eq(contentSections.contentId, contentId));
    const [row] = await tx
      .insert(contentSections)
      .values({ contentId, position: (last?.n ?? 0) + 1, title })
      .returning({ id: contentSections.id });
    await audit(tx, actorId, "section.create", { type: "content", id: contentId }, { title });
    return row!.id;
  });
}

export async function getSectionForEdit(db: Db, contentId: string, sectionId: string) {
  const [row] = await db
    .select({
      id: contentSections.id,
      title: contentSections.title,
      body: contentSections.body,
      position: contentSections.position,
      imageMediaId: contentSections.imageMediaId,
      imageAlt: contentSections.imageAlt,
      imageCaption: contentSections.imageCaption,
      audioMediaId: contentSections.audioMediaId,
      audioTitle: contentSections.audioTitle,
      contentTitle: contents.title,
      contentStatus: contents.status,
    })
    .from(contentSections)
    .innerJoin(contents, eq(contents.id, contentSections.contentId))
    .where(and(eq(contentSections.id, sectionId), eq(contentSections.contentId, contentId)));
  return row ?? null;
}

export async function updateSection(
  db: Db,
  actorId: string,
  contentId: string,
  sectionId: string,
  input: { title: string; body: unknown; media?: SectionMediaInput },
) {
  const body = sanitizeRichDoc(input.body);
  const m = input.media;
  const mediaValues = m
    ? {
        imageMediaId: m.imageMediaId ?? null,
        imageAlt: m.imageMediaId ? (m.imageAlt ?? "") : "",
        imageCaption: m.imageMediaId ? (m.imageCaption ?? "") : "",
        audioMediaId: m.audioMediaId ?? null,
        audioTitle: m.audioMediaId ? (m.audioTitle ?? "") : "",
      }
    : {};
  const bodyText = richTextToPlain(body);
  await db.transaction(async (tx) => {
    const [status] = await tx
      .select({ status: contents.status })
      .from(contents)
      .where(eq(contents.id, contentId));
    if (!status) throw new NotFoundError();
    if (status.status === "published" && bodyText === "") {
      throw new AdminRuleError("متن بخش یک محتوای منتشرشده نمی‌تواند خالی باشد", "body");
    }
    if (m?.imageMediaId) {
      await assertMediaKind(tx, m.imageMediaId, "image", "imageMediaId");
      if (!m.imageAlt) {
        throw new AdminRuleError(
          "برای تصویر یک توضیح کوتاه بنویسید؛ برای کسانی که تصویر را نمی‌بینند خوانده می‌شود",
          "imageAlt",
        );
      }
    }
    if (m?.audioMediaId) await assertMediaKind(tx, m.audioMediaId, "audio", "audioMediaId");
    const updated = await tx
      .update(contentSections)
      .set({ title: input.title, body, bodyText, ...mediaValues })
      .where(and(eq(contentSections.id, sectionId), eq(contentSections.contentId, contentId)))
      .returning({ id: contentSections.id });
    if (updated.length === 0) throw new NotFoundError();
    await refreshReadMinutes(tx, contentId);
    await tx.update(contents).set({ updatedAt: new Date() }).where(eq(contents.id, contentId));
    await audit(
      tx,
      actorId,
      "section.update",
      { type: "content", id: contentId },
      { title: input.title },
    );
  });
}

export async function moveSection(
  db: Db,
  actorId: string,
  contentId: string,
  sectionId: string,
  direction: "up" | "down",
) {
  await db.transaction(async (tx) => {
    const moved = await moveInGroup(
      tx,
      contentSections,
      eq(contentSections.contentId, contentId),
      sectionId,
      direction,
    );
    if (moved) await audit(tx, actorId, "section.move", { type: "content", id: contentId });
  });
}

export async function deleteSection(db: Db, actorId: string, contentId: string, sectionId: string) {
  await db.transaction(async (tx) => {
    const [content] = await tx
      .select({ status: contents.status, n: sectionCount })
      .from(contents)
      .where(eq(contents.id, contentId));
    if (!content) throw new NotFoundError();
    if (content.n <= 1) throw new AdminRuleError("هر محتوا حداقل یک بخش لازم دارد");
    const [row] = await tx
      .delete(contentSections)
      .where(and(eq(contentSections.id, sectionId), eq(contentSections.contentId, contentId)))
      .returning({ title: contentSections.title });
    if (!row) throw new NotFoundError();
    await refreshReadMinutes(tx, contentId);
    await audit(
      tx,
      actorId,
      "section.delete",
      { type: "content", id: contentId },
      { title: row.title },
    );
  });
}
