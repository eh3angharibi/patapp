import { eq, sql } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { openDatabase } from "./client";
import { runMigrations } from "./migrate";
import {
  bookmarks,
  contentSections,
  contents,
  sectionProgress,
  trackSteps,
  tracks,
  users,
} from "./schema";

const conn = openDatabase("pglite:memory");
const db = conn.db;

beforeAll(async () => {
  await runMigrations("pglite:memory", db);
  await db
    .insert(users)
    .values({ id: "u1", name: "کاربر", email: "u1@x.local", phoneNumber: "09120000000" });
  const [content] = await db
    .insert(contents)
    .values({ slug: "c1", kind: "article", title: "مقاله", status: "published" })
    .returning();
  await db.insert(contentSections).values({ contentId: content!.id, position: 1, title: "بخش ۱" });
  await db.insert(tracks).values({ slug: "t1", kind: "category", title: "مسیر", position: 1 });
}, 60_000);

afterAll(() => conn.close());

describe("schema constraints", () => {
  it("rejects two tracks of a kind at the same position", async () => {
    await expect(
      db.insert(tracks).values({ slug: "t2", kind: "category", title: "x", position: 1 }),
    ).rejects.toThrow();
    // Another kind may reuse the position.
    await db.insert(tracks).values({ slug: "s1", kind: "style", title: "x", position: 1 });
  });

  it("rejects the same content twice in a track", async () => {
    const [track] = await db.select().from(tracks).where(eq(tracks.slug, "t1"));
    const [content] = await db.select().from(contents);
    await db.insert(trackSteps).values({ trackId: track!.id, contentId: content!.id, position: 1 });
    await expect(
      db.insert(trackSteps).values({ trackId: track!.id, contentId: content!.id, position: 2 }),
    ).rejects.toThrow();
  });

  it("rejects duplicate bookmarks and progress rows", async () => {
    const [section] = await db.select().from(contentSections);
    const mark = { userId: "u1", contentId: section!.contentId };
    await db.insert(bookmarks).values(mark);
    await expect(db.insert(bookmarks).values(mark)).rejects.toThrow();

    const progress = { ...mark, sectionId: section!.id };
    await db.insert(sectionProgress).values(progress);
    await expect(db.insert(sectionProgress).values(progress)).rejects.toThrow();
  });

  it("cascades user deletion to activity", async () => {
    await db.delete(users).where(eq(users.id, "u1"));
    const [row] = await db.select({ n: sql<number>`count(*)::int` }).from(bookmarks);
    expect(row!.n).toBe(0);
  });
});
