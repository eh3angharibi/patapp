import "server-only";
import { and, asc, count, desc, eq, gte, inArray, isNotNull, isNull, sql } from "drizzle-orm";
import type { Db } from "@/server/db/client";
import {
  activityDays,
  bookmarks,
  contentProgress,
  contents,
  contentSections,
  sectionProgress,
  trackSteps,
  tracks,
} from "@/server/db/schema";
import { addDays, computeStreak, tehranDay } from "@/lib/time";

/** A day counts towards the streak after this much time in the app. */
export const ACTIVE_DAY_SECONDS = 60;
/** Heartbeats further apart than this are treated as a new visit (gap not counted). */
const MAX_PING_GAP_SECONDS = 90;
/** Upper bound credited per heartbeat. */
const MAX_PING_CREDIT_SECONDS = 60;

const published = eq(contents.status, "published");

/** Correlated counts, so lists need one query, not one per row. */
const sectionsTotal = sql<number>`(select count(*) from ${contentSections} where ${contentSections.contentId} = "contents"."id")::int`;
const sectionsDoneFor = (userId: string) =>
  sql<number>`(select count(*) from ${sectionProgress} where ${sectionProgress.contentId} = "contents"."id" and ${sectionProgress.userId} = ${userId})::int`;

const contentCardColumns = {
  id: contents.id,
  slug: contents.slug,
  kind: contents.kind,
  title: contents.title,
  subtitle: contents.subtitle,
  author: contents.author,
  excerpt: contents.excerpt,
  level: contents.level,
  readMinutes: contents.readMinutes,
  coverMediaId: contents.coverMediaId,
};

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------

export type LearnerReport = {
  totalSeconds: number;
  weekSeconds: number;
  activeDays: number;
  streak: number;
  booksDone: number;
  articlesDone: number;
  inProgress: number;
  bookmarks: number;
  /** Last 7 Tehran days, oldest first. */
  week: { day: string; seconds: number }[];
};

export async function getLearnerReport(
  db: Db,
  userId: string,
  now = new Date(),
): Promise<LearnerReport> {
  const today = tehranDay(now);
  const weekStart = addDays(today, -6);

  const [days, done, [open], [saved]] = await Promise.all([
    db
      .select({ day: activityDays.day, seconds: activityDays.seconds })
      .from(activityDays)
      .where(eq(activityDays.userId, userId)),
    db
      .select({ kind: contents.kind, n: count() })
      .from(contentProgress)
      .innerJoin(contents, eq(contents.id, contentProgress.contentId))
      .where(and(eq(contentProgress.userId, userId), isNotNull(contentProgress.completedAt)))
      .groupBy(contents.kind),
    db
      .select({ n: count() })
      .from(contentProgress)
      .where(and(eq(contentProgress.userId, userId), isNull(contentProgress.completedAt))),
    db.select({ n: count() }).from(bookmarks).where(eq(bookmarks.userId, userId)),
  ]);

  const byDay = new Map(days.map((d) => [d.day, d.seconds]));
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = addDays(weekStart, i);
    return { day, seconds: byDay.get(day) ?? 0 };
  });
  const active = days.filter((d) => d.seconds >= ACTIVE_DAY_SECONDS).map((d) => d.day);

  return {
    totalSeconds: days.reduce((sum, d) => sum + d.seconds, 0),
    weekSeconds: week.reduce((sum, d) => sum + d.seconds, 0),
    activeDays: active.length,
    streak: computeStreak(active, today),
    booksDone: done.find((d) => d.kind === "book_summary")?.n ?? 0,
    articlesDone: done.find((d) => d.kind === "article")?.n ?? 0,
    inProgress: open?.n ?? 0,
    bookmarks: saved?.n ?? 0,
    week,
  };
}

/**
 * Adds time spent in the app. The client pings every ~30 s while the page is
 * visible; each ping credits the time since the previous one, capped, and a
 * long gap (tab closed, device asleep) credits nothing.
 */
export async function recordActivity(db: Db, userId: string, now = new Date()) {
  const ts = now.toISOString();
  const gap = sql`extract(epoch from (${ts}::timestamptz - ${activityDays.lastPingAt}))`;
  await db
    .insert(activityDays)
    .values({ userId, day: tehranDay(now), seconds: 0, lastPingAt: now })
    .onConflictDoUpdate({
      target: [activityDays.userId, activityDays.day],
      set: {
        seconds: sql`${activityDays.seconds} + case
          when ${gap} > 0 and ${gap} <= ${MAX_PING_GAP_SECONDS}
          then least(${gap}, ${MAX_PING_CREDIT_SECONDS})::int else 0 end`,
        lastPingAt: sql`greatest(${activityDays.lastPingAt}, ${ts}::timestamptz)`,
      },
    });
}

// ---------------------------------------------------------------------------
// Tracks (paths)
// ---------------------------------------------------------------------------

export type TrackSummary = {
  id: string;
  slug: string;
  kind: "category" | "style";
  title: string;
  tagline: string;
  icon: string;
  tone: string;
  coverMediaId: string | null;
  steps: number;
  done: number;
};

/** Published tracks with the user's progress: categories and styles, in order. */
export async function listTracks(db: Db, userId: string) {
  const rows: TrackSummary[] = await db
    .select({
      id: tracks.id,
      slug: tracks.slug,
      kind: tracks.kind,
      title: tracks.title,
      tagline: tracks.tagline,
      icon: tracks.icon,
      tone: tracks.tone,
      coverMediaId: tracks.coverMediaId,
      steps: sql<number>`count(${contents.id})::int`,
      done: sql<number>`count(${contentProgress.completedAt})::int`,
    })
    .from(tracks)
    .leftJoin(trackSteps, eq(trackSteps.trackId, tracks.id))
    .leftJoin(contents, and(eq(contents.id, trackSteps.contentId), published))
    .leftJoin(
      contentProgress,
      and(eq(contentProgress.contentId, contents.id), eq(contentProgress.userId, userId)),
    )
    .where(eq(tracks.status, "published"))
    .groupBy(tracks.id)
    .orderBy(asc(tracks.kind), asc(tracks.position));

  return {
    categories: rows.filter((t) => t.kind === "category"),
    styles: rows.filter((t) => t.kind === "style"),
  };
}

export type StepState = "done" | "in_progress" | "next" | "upcoming";

/**
 * A track and its steps with the user's state. Steps are a recommended order,
 * not a lock: the first unfinished step is marked `next`.
 */
export async function getTrack(db: Db, slug: string, userId: string) {
  const [track] = await db
    .select()
    .from(tracks)
    .where(and(eq(tracks.slug, slug), eq(tracks.status, "published")));
  if (!track) return null;

  const rows = await db
    .select({
      ...contentCardColumns,
      position: trackSteps.position,
      note: trackSteps.note,
      completedAt: contentProgress.completedAt,
      started: sql<boolean>`${contentProgress.contentId} is not null`,
      sectionsTotal,
      sectionsDone: sectionsDoneFor(userId),
    })
    .from(trackSteps)
    .innerJoin(contents, and(eq(contents.id, trackSteps.contentId), published))
    .leftJoin(
      contentProgress,
      and(eq(contentProgress.contentId, contents.id), eq(contentProgress.userId, userId)),
    )
    .where(eq(trackSteps.trackId, track.id))
    .orderBy(asc(trackSteps.position));

  let nextAssigned = false;
  const steps = rows.map((r) => {
    let state: StepState;
    if (r.completedAt) state = "done";
    else if (!nextAssigned) {
      state = r.started ? "in_progress" : "next";
      nextAssigned = true;
    } else state = r.started ? "in_progress" : "upcoming";
    return { ...r, state };
  });

  const done = steps.filter((s) => s.state === "done").length;
  const minutesLeft = steps
    .filter((s) => s.state !== "done")
    .reduce((sum, s) => sum + s.readMinutes, 0);
  return { track, steps, done, minutesLeft };
}

/** The step after `contentId` in a track, for "next step" after finishing. */
export async function getNextStep(db: Db, trackSlug: string, contentId: string) {
  const rows = await db
    .select({ ...contentCardColumns, trackTitle: tracks.title })
    .from(trackSteps)
    .innerJoin(tracks, and(eq(tracks.id, trackSteps.trackId), eq(tracks.slug, trackSlug)))
    .innerJoin(contents, and(eq(contents.id, trackSteps.contentId), published))
    .orderBy(asc(trackSteps.position));
  const i = rows.findIndex((r) => r.id === contentId);
  return i >= 0 ? (rows[i + 1] ?? null) : null;
}

/** Track metadata only (for breadcrumbs). */
export async function getTrackTitle(db: Db, slug: string) {
  const [row] = await db
    .select({ slug: tracks.slug, title: tracks.title })
    .from(tracks)
    .where(and(eq(tracks.slug, slug), eq(tracks.status, "published")));
  return row ?? null;
}

// ---------------------------------------------------------------------------
// Contents
// ---------------------------------------------------------------------------

/** The most recently touched unfinished content, for "continue". */
export async function getContinueReading(db: Db, userId: string) {
  const [row] = await db
    .select({ ...contentCardColumns, sectionsTotal, sectionsDone: sectionsDoneFor(userId) })
    .from(contentProgress)
    .innerJoin(contents, and(eq(contents.id, contentProgress.contentId), published))
    .where(and(eq(contentProgress.userId, userId), isNull(contentProgress.completedAt)))
    .orderBy(desc(contentProgress.updatedAt))
    .limit(1);
  return row ?? null;
}

export type ContentCard = Awaited<ReturnType<typeof listLibrary>>[number];

/** Published contents, newest first, with the user's progress and bookmark. */
export async function listLibrary(
  db: Db,
  userId: string,
  opts: { kind?: "article" | "book_summary"; onlyBookmarked?: boolean } = {},
) {
  const query = db
    .select({
      ...contentCardColumns,
      sectionsTotal,
      sectionsDone: sectionsDoneFor(userId),
      completedAt: contentProgress.completedAt,
      bookmarkedAt: bookmarks.createdAt,
    })
    .from(contents)
    .leftJoin(
      contentProgress,
      and(eq(contentProgress.contentId, contents.id), eq(contentProgress.userId, userId)),
    )
    .leftJoin(bookmarks, and(eq(bookmarks.contentId, contents.id), eq(bookmarks.userId, userId)))
    .where(
      and(
        published,
        opts.kind ? eq(contents.kind, opts.kind) : undefined,
        opts.onlyBookmarked ? isNotNull(bookmarks.createdAt) : undefined,
      ),
    );
  return opts.onlyBookmarked
    ? query.orderBy(desc(bookmarks.createdAt))
    : query.orderBy(desc(contents.publishedAt), asc(contents.title));
}

/** Everything the reader needs, or null if the content is not published. */
export async function getReadable(db: Db, slug: string, userId: string) {
  const [content] = await db
    .select()
    .from(contents)
    .where(and(eq(contents.slug, slug), published));
  if (!content) return null;

  const [sections, done, [progress], [mark]] = await Promise.all([
    db
      .select({
        id: contentSections.id,
        position: contentSections.position,
        title: contentSections.title,
        body: contentSections.body,
        imageMediaId: contentSections.imageMediaId,
        imageAlt: contentSections.imageAlt,
        imageCaption: contentSections.imageCaption,
        audioMediaId: contentSections.audioMediaId,
        audioTitle: contentSections.audioTitle,
      })
      .from(contentSections)
      .where(eq(contentSections.contentId, content.id))
      .orderBy(asc(contentSections.position)),
    db
      .select({ sectionId: sectionProgress.sectionId })
      .from(sectionProgress)
      .where(and(eq(sectionProgress.userId, userId), eq(sectionProgress.contentId, content.id))),
    db
      .select({ completedAt: contentProgress.completedAt })
      .from(contentProgress)
      .where(and(eq(contentProgress.userId, userId), eq(contentProgress.contentId, content.id))),
    db
      .select({ at: bookmarks.createdAt })
      .from(bookmarks)
      .where(and(eq(bookmarks.userId, userId), eq(bookmarks.contentId, content.id))),
  ]);

  return {
    content,
    sections,
    doneSectionIds: new Set(done.map((d) => d.sectionId)),
    completedAt: progress?.completedAt ?? null,
    bookmarked: Boolean(mark),
  };
}

export class NotReadableError extends Error {
  constructor() {
    super("Section not found in a published content");
  }
}

/**
 * Marks one section as read and, when every section is read, the content as
 * completed. Idempotent. Returns whether the content is now complete.
 */
export async function markSectionRead(
  db: Db,
  userId: string,
  contentId: string,
  sectionId: string,
) {
  const [section] = await db
    .select({ id: contentSections.id })
    .from(contentSections)
    .innerJoin(contents, and(eq(contents.id, contentSections.contentId), published))
    .where(and(eq(contentSections.id, sectionId), eq(contentSections.contentId, contentId)));
  if (!section) throw new NotReadableError();

  return db.transaction(async (tx) => {
    await tx.insert(sectionProgress).values({ userId, sectionId, contentId }).onConflictDoNothing();

    const [[total], [read]] = await Promise.all([
      tx
        .select({ n: count() })
        .from(contentSections)
        .where(eq(contentSections.contentId, contentId)),
      tx
        .select({ n: count() })
        .from(sectionProgress)
        .where(and(eq(sectionProgress.userId, userId), eq(sectionProgress.contentId, contentId))),
    ]);
    const complete = (read?.n ?? 0) >= (total?.n ?? 0);
    const now = new Date();

    await tx
      .insert(contentProgress)
      .values({ userId, contentId, lastSectionId: sectionId, completedAt: complete ? now : null })
      .onConflictDoUpdate({
        target: [contentProgress.userId, contentProgress.contentId],
        set: {
          lastSectionId: sectionId,
          updatedAt: now,
          // Keep the first completion time.
          completedAt: complete
            ? sql`coalesce(${contentProgress.completedAt}, ${now.toISOString()}::timestamptz)`
            : contentProgress.completedAt,
        },
      });
    return { complete };
  });
}

/** Adds or removes a bookmark. Returns the new state. */
export async function toggleBookmark(db: Db, userId: string, contentId: string) {
  const removed = await db
    .delete(bookmarks)
    .where(and(eq(bookmarks.userId, userId), eq(bookmarks.contentId, contentId)))
    .returning({ contentId: bookmarks.contentId });
  if (removed.length > 0) return false;

  const [exists] = await db
    .select({ id: contents.id })
    .from(contents)
    .where(and(eq(contents.id, contentId), published));
  if (!exists) throw new NotReadableError();
  await db.insert(bookmarks).values({ userId, contentId }).onConflictDoNothing();
  return true;
}

/** Tracks that contain a content, for "part of these paths" in the reader. */
export async function tracksContaining(db: Db, contentId: string) {
  return db
    .select({ slug: tracks.slug, title: tracks.title, kind: tracks.kind })
    .from(trackSteps)
    .innerJoin(tracks, and(eq(tracks.id, trackSteps.trackId), eq(tracks.status, "published")))
    .where(eq(trackSteps.contentId, contentId))
    .orderBy(asc(tracks.kind), asc(tracks.position));
}

/** Recently active days (used by tests and future profile views). */
export async function activityBetween(db: Db, userId: string, from: string) {
  return db
    .select()
    .from(activityDays)
    .where(and(eq(activityDays.userId, userId), gte(activityDays.day, from)))
    .orderBy(asc(activityDays.day));
}

/** Ids of contents that sit in any of the given published tracks (for personal suggestions). */
export async function contentIdsInTracks(db: Db, slugs: string[]) {
  if (slugs.length === 0) return new Set<string>();
  const rows = await db
    .selectDistinct({ id: trackSteps.contentId })
    .from(trackSteps)
    .innerJoin(tracks, eq(tracks.id, trackSteps.trackId))
    .where(and(inArray(tracks.slug, slugs), eq(tracks.status, "published")));
  return new Set(rows.map((r) => r.id));
}
