import { eq, inArray, max } from "drizzle-orm";
import type { Db } from "@/server/db/client";
import { auditLog, contents, tracks } from "@/server/db/schema";
import { SEED_CONTENTS, SEED_TRACKS } from "./catalog";
import { seedCatalog } from "./index";
import { addTrackTestImages } from "./test-images";

/** Audit action that marks the sample content as added, so it is added only once. */
export const SAMPLE_SEED_ACTION = "seed.sample";

/**
 * Adds the sample catalog (articles, book summaries, paths) and test track images to a
 * database, once. Runs on every start of the deployed app and does nothing after its first run,
 * so sample items an admin later edits or deletes stay that way.
 *
 * Nothing that exists is changed: catalog items whose slug is already taken are skipped,
 * and new paths go after the existing ones.
 */
export async function seedSampleContentOnce(db: Db, storageDir: string, log = console.log) {
  const [done] = await db
    .select({ id: auditLog.id })
    .from(auditLog)
    .where(eq(auditLog.action, SAMPLE_SEED_ACTION))
    .limit(1);
  if (done) return false;

  const contentSlugs = SEED_CONTENTS.map((c) => c.slug);
  const trackSlugs = SEED_TRACKS.map((t) => t.slug);
  const [takenContents, takenTracks] = await Promise.all([
    db.select({ slug: contents.slug }).from(contents).where(inArray(contents.slug, contentSlugs)),
    db.select({ slug: tracks.slug }).from(tracks).where(inArray(tracks.slug, trackSlugs)),
  ]);
  const skipContent = new Set(takenContents.map((r) => r.slug));
  const skipTrack = new Set(takenTracks.map((r) => r.slug));

  const newContents = SEED_CONTENTS.filter((c) => !skipContent.has(c.slug));
  // A new path keeps only steps whose content is added here, so existing items are not linked.
  const newTracks = SEED_TRACKS.filter((t) => !skipTrack.has(t.slug))
    .map((t) => ({ ...t, steps: t.steps.filter((s) => !skipContent.has(s.content)) }))
    .filter((t) => t.steps.length > 0);

  const positions = await db
    .select({ kind: tracks.kind, last: max(tracks.position) })
    .from(tracks)
    .groupBy(tracks.kind);
  const after = Object.fromEntries(positions.map((p) => [p.kind, p.last ?? 0]));

  const result = await seedCatalog(
    db,
    { contents: newContents, tracks: newTracks },
    { category: after.category ?? 0, style: after.style ?? 0 },
  );
  const images = await addTrackTestImages(db, storageDir, log);

  await db.insert(auditLog).values({
    actorId: null,
    action: SAMPLE_SEED_ACTION,
    entityType: "system",
    meta: { contents: result.contents, tracks: result.tracks, images },
  });
  log(
    `Sample content added: ${result.contents} contents, ${result.tracks} paths, ${images} images.`,
  );
  return true;
}
