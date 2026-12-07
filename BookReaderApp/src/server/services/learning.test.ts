import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { openDatabase } from "@/server/db/client";
import { runMigrations } from "@/server/db/migrate";
import { activityDays, contents, contentSections, users } from "@/server/db/schema";
import { seedCatalog } from "@/server/seed";
import { SEED_CONTENTS, SEED_TRACKS } from "@/server/seed/catalog";
import {
  getLearnerReport,
  getNextStep,
  getReadable,
  getTrack,
  listLibrary,
  listTracks,
  markSectionRead,
  NotReadableError,
  recordActivity,
  toggleBookmark,
} from "./learning";

const conn = openDatabase("pglite:memory");
const db = conn.db;
const U = "learner";

beforeAll(async () => {
  await runMigrations("pglite:memory", db);
  await seedCatalog(db);
  await db.insert(users).values({ id: U, name: "مدیر", email: "l@x.local" });
}, 60_000);
afterAll(() => conn.close());

async function readAll(slug: string) {
  const r = (await getReadable(db, slug, U))!;
  let last = { complete: false };
  for (const s of r.sections) last = await markSectionRead(db, U, r.content.id, s.id);
  return last;
}

describe("seed", () => {
  it("is idempotent", async () => {
    await seedCatalog(db);
    const all = await db.select({ id: contents.id }).from(contents);
    expect(all).toHaveLength(SEED_CONTENTS.length);
    const { categories, styles } = await listTracks(db, U);
    expect(categories.length + styles.length).toBe(SEED_TRACKS.length);
  });
});

describe("paths", () => {
  it("lists categories and styles with step counts", async () => {
    const { categories, styles } = await listTracks(db, U);
    const finance = categories.find((t) => t.slug === "finance")!;
    expect(finance).toMatchObject({ steps: 5, done: 0 });
    expect(styles.every((t) => t.kind === "style")).toBe(true);
  });

  it("marks the first unfinished step as next, then follows progress", async () => {
    let track = (await getTrack(db, "finance", U))!;
    expect(track.steps.map((s) => s.state)).toEqual([
      "next",
      "upcoming",
      "upcoming",
      "upcoming",
      "upcoming",
    ]);

    // Read one section of step 1: in progress.
    const first = (await getReadable(db, "financial-statements-101", U))!;
    const r = await markSectionRead(db, U, first.content.id, first.sections[0]!.id);
    expect(r.complete).toBe(false);
    track = (await getTrack(db, "finance", U))!;
    expect(track.steps[0]).toMatchObject({ state: "in_progress", sectionsDone: 1 });

    // Finish it: done, and step 2 becomes next.
    expect((await readAll("financial-statements-101")).complete).toBe(true);
    track = (await getTrack(db, "finance", U))!;
    expect(track.steps.slice(0, 2).map((s) => s.state)).toEqual(["done", "next"]);
    expect(track.done).toBe(1);

    const next = await getNextStep(db, "finance", first.content.id);
    expect(next?.slug).toBe("financial-intelligence");
  });

  it("counts progress shared across tracks", async () => {
    await readAll("one-minute-manager");
    const { categories, styles } = await listTracks(db, U);
    expect(categories.find((t) => t.slug === "leadership")?.done).toBe(1);
    expect(styles.find((t) => t.slug === "situational")?.done).toBe(1);
  });

  it("refuses sections of another or unpublished content", async () => {
    const a = (await getReadable(db, "deep-work", U))!;
    const b = (await getReadable(db, "atomic-habits", U))!;
    await expect(markSectionRead(db, U, a.content.id, b.sections[0]!.id)).rejects.toThrow(
      NotReadableError,
    );
    await db.update(contents).set({ status: "draft" }).where(eq(contents.id, a.content.id));
    await expect(markSectionRead(db, U, a.content.id, a.sections[0]!.id)).rejects.toThrow(
      NotReadableError,
    );
    expect(await getReadable(db, "deep-work", U)).toBeNull();
    await db.update(contents).set({ status: "published" }).where(eq(contents.id, a.content.id));
  });
});

describe("bookmarks and library", () => {
  it("toggles bookmarks", async () => {
    const r = (await getReadable(db, "atomic-habits", U))!;
    expect(await toggleBookmark(db, U, r.content.id)).toBe(true);
    expect((await getReadable(db, "atomic-habits", U))!.bookmarked).toBe(true);
    const saved = await listLibrary(db, U, { onlyBookmarked: true });
    expect(saved.map((c) => c.slug)).toEqual(["atomic-habits"]);
    expect(await toggleBookmark(db, U, r.content.id)).toBe(false);
    expect(await listLibrary(db, U, { onlyBookmarked: true })).toHaveLength(0);
    await toggleBookmark(db, U, r.content.id);
  });

  it("filters the library by kind", async () => {
    const books = await listLibrary(db, U, { kind: "book_summary" });
    expect(books.length).toBe(SEED_CONTENTS.filter((c) => c.kind === "book_summary").length);
    expect(books.every((c) => c.kind === "book_summary")).toBe(true);
  });
});

describe("activity and report", () => {
  it("credits time between close heartbeats only", async () => {
    const t0 = new Date("2026-12-07T08:00:00Z");
    const at = (s: number) => new Date(t0.getTime() + s * 1000);
    await recordActivity(db, U, t0); // first ping of the day: 0
    await recordActivity(db, U, at(30)); // +30
    await recordActivity(db, U, at(60)); // +30
    await recordActivity(db, U, at(400)); // gap too long: +0
    await recordActivity(db, U, at(430)); // +30
    await recordActivity(db, U, at(430)); // duplicate: +0
    const [row] = await db.select().from(activityDays).where(eq(activityDays.userId, U));
    expect(row).toMatchObject({ day: "2026-12-07", seconds: 90 });
  });

  it("summarizes the learner's activity", async () => {
    await db.insert(activityDays).values([
      { userId: U, day: "2026-12-06", seconds: 600 },
      { userId: U, day: "2026-12-05", seconds: 30 }, // below the active threshold
    ]);
    const report = await getLearnerReport(db, U, new Date("2026-12-07T10:00:00Z"));
    expect(report).toMatchObject({
      totalSeconds: 720,
      weekSeconds: 720,
      activeDays: 2,
      streak: 2,
      articlesDone: 1,
      booksDone: 1,
      bookmarks: 1,
    });
    expect(report.inProgress).toBeGreaterThanOrEqual(0);
    expect(report.week).toHaveLength(7);
    expect(report.week.at(-1)).toEqual({ day: "2026-12-07", seconds: 90 });
  });
});

describe("content sections", () => {
  it("keeps sections when re-seeding unchanged content", async () => {
    const before = await db.select({ id: contentSections.id }).from(contentSections);
    await seedCatalog(db);
    const after = await db.select({ id: contentSections.id }).from(contentSections);
    expect(after.map((s) => s.id).sort()).toEqual(before.map((s) => s.id).sort());
  });
});
