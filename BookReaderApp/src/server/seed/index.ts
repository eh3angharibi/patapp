import { eq, inArray, sql } from "drizzle-orm";
import type { Db } from "@/server/db/client";
import { contents, contentSections, trackSteps, tracks } from "@/server/db/schema";
import { richTextFromMarkdown, richTextToPlain } from "@/lib/rich-text";
import { SEED_CONTENTS, SEED_TRACKS, type SeedContent, type SeedTrack } from "./catalog";

/** Persian non-fiction reads at roughly this many words per minute. */
const WORDS_PER_MINUTE = 180;

export function readMinutes(text: string) {
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

/**
 * Upserts the sample catalog by slug. Safe to run repeatedly: sections and
 * steps of seeded items are replaced, and nothing else is touched. Learner
 * progress on a seeded content is kept unless its sections change.
 */
export async function seedCatalog(
  db: Db,
  catalog: { contents: SeedContent[]; tracks: SeedTrack[] } = {
    contents: SEED_CONTENTS,
    tracks: SEED_TRACKS,
  },
) {
  const publishedAt = new Date();
  await db.transaction(async (tx) => {
    const idBySlug = new Map<string, string>();

    for (const [i, c] of catalog.contents.entries()) {
      const sections = c.sections.map((s, position) => {
        const body = richTextFromMarkdown(s.md);
        return { position: position + 1, title: s.title, body, bodyText: richTextToPlain(body) };
      });
      const values = {
        slug: c.slug,
        kind: c.kind,
        title: c.title,
        subtitle: c.subtitle ?? "",
        author: c.author ?? null,
        excerpt: c.excerpt,
        level: c.level,
        readMinutes: readMinutes(sections.map((s) => s.bodyText).join(" ")),
        status: "published" as const,
        // Stagger so "newest first" keeps catalog order.
        publishedAt: new Date(publishedAt.getTime() - i * 60_000),
      };
      const [row] = await tx
        .insert(contents)
        .values(values)
        .onConflictDoUpdate({ target: contents.slug, set: values })
        .returning({ id: contents.id });
      idBySlug.set(c.slug, row!.id);

      const existing = await tx
        .select({ title: contentSections.title, bodyText: contentSections.bodyText })
        .from(contentSections)
        .where(eq(contentSections.contentId, row!.id))
        .orderBy(contentSections.position);
      const unchanged =
        existing.length === sections.length &&
        existing.every(
          (e, j) => e.title === sections[j]!.title && e.bodyText === sections[j]!.bodyText,
        );
      if (!unchanged) {
        await tx.delete(contentSections).where(eq(contentSections.contentId, row!.id));
        await tx
          .insert(contentSections)
          .values(sections.map((s) => ({ ...s, contentId: row!.id })));
      }
    }

    // Free the (kind, position) slots, then write tracks in catalog order.
    const slugs = catalog.tracks.map((t) => t.slug);
    if (slugs.length > 0) {
      await tx
        .update(tracks)
        .set({ position: sql`-${tracks.position} - 1000` })
        .where(inArray(tracks.slug, slugs));
    }
    const positions = { category: 0, style: 0 };
    for (const t of catalog.tracks) {
      const values = {
        slug: t.slug,
        kind: t.kind,
        title: t.title,
        tagline: t.tagline,
        description: t.description,
        icon: t.icon,
        tone: t.tone,
        position: ++positions[t.kind],
        status: "published" as const,
      };
      const [row] = await tx
        .insert(tracks)
        .values(values)
        .onConflictDoUpdate({ target: tracks.slug, set: values })
        .returning({ id: tracks.id });

      await tx.delete(trackSteps).where(eq(trackSteps.trackId, row!.id));
      await tx.insert(trackSteps).values(
        t.steps.map((s, i) => {
          const contentId = idBySlug.get(s.content);
          if (!contentId) throw new Error(`Track ${t.slug}: unknown content ${s.content}`);
          return { trackId: row!.id, contentId, position: i + 1, note: s.note };
        }),
      );
    }
  });

  return { contents: catalog.contents.length, tracks: catalog.tracks.length };
}
