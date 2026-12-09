import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { openDatabase } from "@/server/db/client";
import { runMigrations } from "@/server/db/migrate";
import { contents, tracks } from "@/server/db/schema";
import { SEED_CONTENTS, SEED_TRACKS } from "./catalog";
import { seedSampleContentOnce } from "./sample";

const conn = openDatabase("pglite:memory");
const db = conn.db;
const storage = mkdtempSync(path.join(tmpdir(), "pat-seed-"));
const quiet = () => {};

beforeAll(() => runMigrations("pglite:memory", db), 60_000);
afterAll(async () => {
  await conn.close();
  rmSync(storage, { recursive: true, force: true });
});

describe("seedSampleContentOnce", () => {
  it("adds the catalog once and leaves existing items alone", async () => {
    const first = SEED_CONTENTS[0]!;
    await db.insert(contents).values({
      slug: first.slug,
      kind: first.kind,
      title: "نوشته مدیر",
      excerpt: "",
      level: "intro",
    });

    expect(await seedSampleContentOnce(db, storage, quiet)).toBe(true);

    const all = await db.select({ slug: contents.slug, title: contents.title }).from(contents);
    expect(all).toHaveLength(SEED_CONTENTS.length);
    expect(all.find((c) => c.slug === first.slug)!.title).toBe("نوشته مدیر");
    const paths = await db.select({ cover: tracks.coverMediaId }).from(tracks);
    expect(paths).toHaveLength(SEED_TRACKS.length);
    expect(paths.every((t) => t.cover)).toBe(true);

    // Deleted sample items do not come back on the next start.
    await db.delete(contents).where(eq(contents.slug, SEED_CONTENTS[1]!.slug));
    expect(await seedSampleContentOnce(db, storage, quiet)).toBe(false);
    expect(await db.select().from(contents)).toHaveLength(SEED_CONTENTS.length - 1);
  }, 60_000);
});
