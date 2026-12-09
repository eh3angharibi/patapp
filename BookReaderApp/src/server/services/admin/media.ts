import "server-only";
import { randomUUID } from "node:crypto";
import { and, desc, eq, inArray, or, sql } from "drizzle-orm";
import type { Db } from "@/server/db/client";
import { contents, contentSections, media, roleModelPhotos, tracks } from "@/server/db/schema";
import { MEDIA_FORMATS, MEDIA_LIMITS, formatBytes, type MediaKind } from "@/lib/media";
import { imageSize, sniff } from "@/server/media/sniff";
import type { Storage } from "@/server/storage/types";
import { audit, type Tx } from "./audit";
import { AdminRuleError, NotFoundError } from "./errors";

/** Enough of the file to find a JPEG's size past a large EXIF block. */
const HEADER_BYTES = 256 * 1024;

const previewColumns = {
  id: media.id,
  kind: media.kind,
  mimeType: media.mimeType,
  originalName: media.originalName,
  sizeBytes: media.sizeBytes,
  width: media.width,
  height: media.height,
  durationSec: media.durationSec,
};

const usageCount = sql<number>`(
  (select count(*) from ${contents} where ${contents.coverMediaId} = "media"."id")
  + (select count(*) from ${contentSections}
     where ${contentSections.imageMediaId} = "media"."id" or ${contentSections.audioMediaId} = "media"."id")
  + (select count(*) from ${tracks} where ${tracks.coverMediaId} = "media"."id")
  + (select count(*) from ${roleModelPhotos} where ${roleModelPhotos.mediaId} = "media"."id")
)::int`;

const unsupported = () =>
  new AdminRuleError(
    `این نوع فایل پشتیبانی نمی‌شود. تصویر: ${MEDIA_FORMATS.image}؛ صوت: ${MEDIA_FORMATS.audio}`,
  );
const tooLarge = (kind: MediaKind) =>
  new AdminRuleError(
    `حجم ${kind === "image" ? "تصویر" : "فایل صوتی"} حداکثر ${formatBytes(MEDIA_LIMITS[kind])} است`,
  );

function cleanName(name: string) {
  const base = name.split(/[\\/]/).pop() ?? "";
  return base.replace(/[\u0000-\u001f\u007f]/g, "").slice(0, 200) || null;
}

function concat(parts: Uint8Array[]) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

/**
 * Streams an upload into storage. The type comes from the file's bytes, not its name or the
 * browser's claim, and the size limit is enforced while reading, so an oversized file never
 * lands on disk.
 */
export async function storeUpload(
  db: Db,
  storage: Storage,
  actorId: string,
  input: {
    body: AsyncIterable<Uint8Array>;
    originalName: string;
    /** Measured by the browser; only shown to admins, so it is just clamped. */
    durationSec?: number | null;
    declaredSize?: number | null;
    now?: Date;
  },
) {
  const it = input.body[Symbol.asyncIterator]();
  const first: Uint8Array[] = [];
  let firstLength = 0;
  while (firstLength < 16) {
    const r = await it.next();
    if (r.done) break;
    first.push(r.value);
    firstLength += r.value.length;
  }
  const type = sniff(concat(first));
  if (!type) throw unsupported();
  const limit = MEDIA_LIMITS[type.kind];
  if (input.declaredSize && input.declaredSize > limit) throw tooLarge(type.kind);

  const id = randomUUID();
  const now = input.now ?? new Date();
  const key = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${id}.${type.ext}`;

  let size = 0;
  const head: Uint8Array[] = [];
  let headLength = 0;
  const take = (chunk: Uint8Array) => {
    size += chunk.length;
    if (size > limit) throw tooLarge(type.kind);
    if (headLength < HEADER_BYTES) {
      head.push(chunk);
      headLength += chunk.length;
    }
    return chunk;
  };
  async function* chunks() {
    for (const chunk of first) yield take(chunk);
    for (;;) {
      const r = await it.next();
      if (r.done) return;
      yield take(r.value);
    }
  }
  await storage.save(key, chunks());

  const dims = type.kind === "image" ? imageSize(concat(head), type.mime) : null;
  const d = input.durationSec;
  const durationSec =
    type.kind === "audio" && d != null && Number.isFinite(d) && d > 0 && d < 86_400
      ? Math.round(d)
      : null;
  const originalName = cleanName(input.originalName);
  try {
    return await db.transaction(async (tx) => {
      const [row] = await tx
        .insert(media)
        .values({
          id,
          storageKey: key,
          kind: type.kind,
          mimeType: type.mime,
          sizeBytes: size,
          originalName,
          width: dims?.width ?? null,
          height: dims?.height ?? null,
          durationSec,
          uploadedBy: actorId,
        })
        .returning(previewColumns);
      await audit(tx, actorId, "media.upload", { type: "media", id }, { name: originalName });
      return row!;
    });
  } catch (err) {
    await storage.remove(key);
    throw err;
  }
}

/** Throws a field error unless `id` is a stored file of the given kind. */
export async function assertMediaKind(tx: Tx, id: string, kind: MediaKind, field: string) {
  const [row] = await tx.select({ kind: media.kind }).from(media).where(eq(media.id, id));
  if (!row || row.kind !== kind) {
    throw new AdminRuleError(
      kind === "image"
        ? "فایل تصویر پیدا نشد؛ دوباره بارگذاری کنید"
        : "فایل صوتی پیدا نشد؛ دوباره بارگذاری کنید",
      field,
    );
  }
}

/** Previews for the given ids (nulls skipped), keyed by id. */
export async function getMediaPreviews(db: Db, ids: (string | null)[]) {
  const wanted = ids.filter((v): v is string => Boolean(v));
  const rows = wanted.length
    ? await db.select(previewColumns).from(media).where(inArray(media.id, wanted))
    : [];
  return new Map(rows.map((r) => [r.id, r]));
}

/** The media library, newest first, with where each file is used. */
export async function listMedia(db: Db, opts: { kind?: MediaKind; unused?: boolean } = {}) {
  const rows = await db
    .select({ ...previewColumns, createdAt: media.createdAt, uses: usageCount })
    .from(media)
    .where(
      and(
        opts.kind ? eq(media.kind, opts.kind) : undefined,
        opts.unused ? sql`${usageCount} = 0` : undefined,
      ),
    )
    .orderBy(desc(media.createdAt))
    .limit(300);
  return rows;
}

/** Contents that use each of the given files (as cover, section image or section audio). */
export async function mediaUsage(db: Db, ids: string[]) {
  const usage = new Map<string, { id: string; title: string }[]>();
  if (ids.length === 0) return usage;
  const [covers, sections] = await Promise.all([
    db
      .select({ mediaId: contents.coverMediaId, id: contents.id, title: contents.title })
      .from(contents)
      .where(inArray(contents.coverMediaId, ids)),
    db
      .selectDistinct({
        imageId: contentSections.imageMediaId,
        audioId: contentSections.audioMediaId,
        id: contents.id,
        title: contents.title,
      })
      .from(contentSections)
      .innerJoin(contents, eq(contents.id, contentSections.contentId))
      .where(
        or(inArray(contentSections.imageMediaId, ids), inArray(contentSections.audioMediaId, ids)),
      ),
  ]);
  const add = (mediaId: string | null, item: { id: string; title: string }) => {
    if (!mediaId || !ids.includes(mediaId)) return;
    const list = usage.get(mediaId) ?? [];
    if (!list.some((x) => x.id === item.id)) list.push({ id: item.id, title: item.title });
    usage.set(mediaId, list);
  };
  for (const c of covers) add(c.mediaId, c);
  for (const s of sections) {
    add(s.imageId, s);
    add(s.audioId, s);
  }
  return usage;
}

/** Deletes an unused file. Files in use must first be removed from their content. */
export async function deleteMedia(db: Db, storage: Storage, actorId: string, id: string) {
  const key = await db.transaction(async (tx) => {
    const [row] = await tx
      .select({ key: media.storageKey, name: media.originalName, uses: usageCount })
      .from(media)
      .where(eq(media.id, id));
    if (!row) throw new NotFoundError();
    if (row.uses > 0) {
      throw new AdminRuleError("این فایل در محتوا استفاده شده؛ اول آن را از محتوا بردارید");
    }
    await tx.delete(media).where(eq(media.id, id));
    await audit(tx, actorId, "media.delete", { type: "media", id }, { name: row.name });
    return row.key;
  });
  await storage.remove(key);
}

/**
 * The file, if this viewer may see it: admins see everything; other users only files of
 * published contents.
 */
export async function getViewableMedia(db: Db, id: string, viewer: { role?: string | null }) {
  const [row] = await db
    .select({
      id: media.id,
      storageKey: media.storageKey,
      mimeType: media.mimeType,
      sizeBytes: media.sizeBytes,
    })
    .from(media)
    .where(eq(media.id, id));
  if (!row) return null;
  if (viewer.role === "admin") return row;
  const [cover] = await db
    .select({ id: contents.id })
    .from(contents)
    .where(and(eq(contents.status, "published"), eq(contents.coverMediaId, id)))
    .limit(1);
  if (cover) return row;
  const [section] = await db
    .select({ id: contentSections.id })
    .from(contentSections)
    .innerJoin(
      contents,
      and(eq(contents.id, contentSections.contentId), eq(contents.status, "published")),
    )
    .where(or(eq(contentSections.imageMediaId, id), eq(contentSections.audioMediaId, id)))
    .limit(1);
  return section ? row : null;
}
