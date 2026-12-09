import "server-only";
import { and, asc, eq, max, notInArray, sql } from "drizzle-orm";
import type { Db } from "@/server/db/client";
import { contents, trackSteps, tracks } from "@/server/db/schema";
import type { TrackInput } from "@/lib/admin-schemas";
import { audit, type Tx } from "./audit";
import { newSlug } from "./contents";
import { AdminRuleError, isUniqueViolation, NotFoundError } from "./errors";
import { assertMediaKind } from "./media";
import { moveInGroup } from "./ordering";

const stepCount = sql<number>`(select count(*) from ${trackSteps} where ${trackSteps.trackId} = "tracks"."id")::int`;

function trackValues(input: TrackInput) {
  return {
    kind: input.kind,
    title: input.title,
    tagline: input.tagline,
    description: input.description,
    icon: input.icon,
    tone: input.tone,
    coverMediaId: input.coverMediaId ?? null,
  };
}

async function nextPosition(tx: Tx, kind: "category" | "style") {
  const [row] = await tx
    .select({ n: max(tracks.position) })
    .from(tracks)
    .where(eq(tracks.kind, kind));
  return (row?.n ?? 0) + 1;
}

async function writeOrSlugError<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (isUniqueViolation(err)) throw new AdminRuleError("این نشانی قبلاً استفاده شده است", "slug");
    throw err;
  }
}

export async function listTracksAdmin(db: Db) {
  return db
    .select({
      id: tracks.id,
      slug: tracks.slug,
      kind: tracks.kind,
      title: tracks.title,
      tagline: tracks.tagline,
      icon: tracks.icon,
      tone: tracks.tone,
      status: tracks.status,
      steps: stepCount,
    })
    .from(tracks)
    .orderBy(asc(tracks.kind), asc(tracks.position));
}

export async function getTrackForEdit(db: Db, id: string) {
  const [track] = await db.select().from(tracks).where(eq(tracks.id, id));
  if (!track) return null;
  const steps = await db
    .select({
      id: trackSteps.id,
      position: trackSteps.position,
      note: trackSteps.note,
      contentId: contents.id,
      title: contents.title,
      kind: contents.kind,
      status: contents.status,
    })
    .from(trackSteps)
    .innerJoin(contents, eq(contents.id, trackSteps.contentId))
    .where(eq(trackSteps.trackId, id))
    .orderBy(asc(trackSteps.position));
  const available = await db
    .select({
      id: contents.id,
      title: contents.title,
      kind: contents.kind,
      status: contents.status,
    })
    .from(contents)
    .where(
      steps.length
        ? notInArray(
            contents.id,
            steps.map((s) => s.contentId),
          )
        : undefined,
    )
    .orderBy(asc(contents.kind), asc(contents.title));
  return { track, steps, available };
}

export async function createTrack(db: Db, actorId: string, input: TrackInput) {
  return writeOrSlugError(() =>
    db.transaction(async (tx) => {
      if (input.coverMediaId)
        await assertMediaKind(tx, input.coverMediaId, "image", "coverMediaId");
      const [row] = await tx
        .insert(tracks)
        .values({
          ...trackValues(input),
          slug: input.slug || newSlug("path"),
          position: await nextPosition(tx, input.kind),
        })
        .returning({ id: tracks.id });
      await audit(
        tx,
        actorId,
        "track.create",
        { type: "track", id: row!.id },
        { title: input.title },
      );
      return row!.id;
    }),
  );
}

export async function updateTrack(db: Db, actorId: string, id: string, input: TrackInput) {
  await writeOrSlugError(() =>
    db.transaction(async (tx) => {
      const [current] = await tx.select().from(tracks).where(eq(tracks.id, id));
      if (!current) throw new NotFoundError();
      if (input.coverMediaId)
        await assertMediaKind(tx, input.coverMediaId, "image", "coverMediaId");
      await tx
        .update(tracks)
        .set({
          ...trackValues(input),
          slug: input.slug || current.slug,
          // Moving to the other list puts it at the end of that list.
          position:
            input.kind === current.kind ? current.position : await nextPosition(tx, input.kind),
        })
        .where(eq(tracks.id, id));
      await audit(tx, actorId, "track.update", { type: "track", id }, { title: input.title });
    }),
  );
}

export async function setTrackStatus(
  db: Db,
  actorId: string,
  id: string,
  status: "draft" | "published",
) {
  await db.transaction(async (tx) => {
    const [track] = await tx
      .select({ title: tracks.title, steps: stepCount })
      .from(tracks)
      .where(eq(tracks.id, id));
    if (!track) throw new NotFoundError();
    if (status === "published" && track.steps === 0) {
      throw new AdminRuleError("برای انتشار، مسیر حداقل یک گام لازم دارد");
    }
    await tx.update(tracks).set({ status }).where(eq(tracks.id, id));
    await audit(
      tx,
      actorId,
      status === "published" ? "track.publish" : "track.unpublish",
      {
        type: "track",
        id,
      },
      { title: track.title },
    );
  });
}

export async function deleteTrack(db: Db, actorId: string, id: string) {
  await db.transaction(async (tx) => {
    const [row] = await tx
      .delete(tracks)
      .where(eq(tracks.id, id))
      .returning({ title: tracks.title });
    if (!row) throw new NotFoundError();
    await audit(tx, actorId, "track.delete", { type: "track", id }, { title: row.title });
  });
}

export async function moveTrack(db: Db, actorId: string, id: string, direction: "up" | "down") {
  await db.transaction(async (tx) => {
    const [track] = await tx.select({ kind: tracks.kind }).from(tracks).where(eq(tracks.id, id));
    if (!track) throw new NotFoundError();
    if (await moveInGroup(tx, tracks, eq(tracks.kind, track.kind), id, direction)) {
      await audit(tx, actorId, "track.move", { type: "track", id });
    }
  });
}

// ---------------------------------------------------------------------------
// Steps
// ---------------------------------------------------------------------------

export async function addStep(
  db: Db,
  actorId: string,
  trackId: string,
  contentId: string,
  note: string,
) {
  await db.transaction(async (tx) => {
    const [[track], [content]] = await Promise.all([
      tx.select({ id: tracks.id }).from(tracks).where(eq(tracks.id, trackId)),
      tx.select({ title: contents.title }).from(contents).where(eq(contents.id, contentId)),
    ]);
    if (!track || !content) throw new NotFoundError();
    const [last] = await tx
      .select({ n: max(trackSteps.position) })
      .from(trackSteps)
      .where(eq(trackSteps.trackId, trackId));
    try {
      await tx
        .insert(trackSteps)
        .values({ trackId, contentId, note, position: (last?.n ?? 0) + 1 });
    } catch (err) {
      if (isUniqueViolation(err)) throw new AdminRuleError("این محتوا قبلاً در مسیر هست");
      throw err;
    }
    await audit(tx, actorId, "step.add", { type: "track", id: trackId }, { title: content.title });
  });
}

export async function updateStepNote(
  db: Db,
  actorId: string,
  trackId: string,
  stepId: string,
  note: string,
) {
  await db.transaction(async (tx) => {
    const rows = await tx
      .update(trackSteps)
      .set({ note })
      .where(and(eq(trackSteps.id, stepId), eq(trackSteps.trackId, trackId)))
      .returning({ id: trackSteps.id });
    if (rows.length === 0) throw new NotFoundError();
    await audit(tx, actorId, "step.update", { type: "track", id: trackId });
  });
}

export async function moveStep(
  db: Db,
  actorId: string,
  trackId: string,
  stepId: string,
  direction: "up" | "down",
) {
  await db.transaction(async (tx) => {
    if (await moveInGroup(tx, trackSteps, eq(trackSteps.trackId, trackId), stepId, direction)) {
      await audit(tx, actorId, "step.move", { type: "track", id: trackId });
    }
  });
}

export async function removeStep(db: Db, actorId: string, trackId: string, stepId: string) {
  await db.transaction(async (tx) => {
    const [track] = await tx
      .select({ status: tracks.status, steps: stepCount })
      .from(tracks)
      .where(eq(tracks.id, trackId));
    if (!track) throw new NotFoundError();
    if (track.status === "published" && track.steps <= 1) {
      throw new AdminRuleError("مسیر منتشرشده باید حداقل یک گام داشته باشد");
    }
    const rows = await tx
      .delete(trackSteps)
      .where(and(eq(trackSteps.id, stepId), eq(trackSteps.trackId, trackId)))
      .returning({ id: trackSteps.id });
    if (rows.length === 0) throw new NotFoundError();
    await audit(tx, actorId, "step.remove", { type: "track", id: trackId });
  });
}
