import { eq, sql } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { openDatabase } from "./client";
import { runMigrations } from "./migrate";
import { books, sectionLikes, sectionProgress, sections, users } from "./schema";

const conn = openDatabase("pglite:memory");
const db = conn.db;

beforeAll(async () => {
  await runMigrations("pglite:memory", db);
  await db
    .insert(users)
    .values({ id: "u1", name: "کاربر", email: "u1@x.local", phoneNumber: "09120000000" });
  const [book] = await db
    .insert(books)
    .values({ slug: "b1", title: "کتاب", position: 1, status: "published" })
    .returning();
  await db.insert(sections).values({ bookId: book!.id, position: 1, title: "بخش ۱" });
}, 60_000);

afterAll(() => conn.close());

describe("schema constraints", () => {
  it("rejects two books at the same position", async () => {
    await expect(
      db.insert(books).values({ slug: "b2", title: "x", position: 1 }),
    ).rejects.toThrow();
  });

  it("rejects duplicate likes and progress rows", async () => {
    const [section] = await db.select().from(sections);
    const like = { userId: "u1", sectionId: section!.id };
    await db.insert(sectionLikes).values(like);
    await expect(db.insert(sectionLikes).values(like)).rejects.toThrow();

    const progress = { ...like, bookId: section!.bookId, completedAt: new Date() };
    await db.insert(sectionProgress).values(progress);
    await expect(db.insert(sectionProgress).values(progress)).rejects.toThrow();
  });

  it("cascades user deletion to activity", async () => {
    await db.delete(users).where(eq(users.id, "u1"));
    const [row] = await db.select({ n: sql<number>`count(*)::int` }).from(sectionLikes);
    expect(row!.n).toBe(0);
  });
});
