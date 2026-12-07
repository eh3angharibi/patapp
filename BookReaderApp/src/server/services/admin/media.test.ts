import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { openDatabase } from "@/server/db/client";
import { runMigrations } from "@/server/db/migrate";
import { contentSections, media, users } from "@/server/db/schema";
import { createLocalStorage } from "@/server/storage/local";
import { bytes, chunked, jpeg, mp3, png } from "@/test/media-fixtures";
import { createContent, setContentStatus, updateContent, updateSection } from "./contents";
import { AdminRuleError } from "./errors";
import { deleteMedia, getViewableMedia, listMedia, mediaUsage, storeUpload } from "./media";

const conn = openDatabase("pglite:memory");
const db = conn.db;
const ADMIN = "admin-1";
let root: string;
let storage: ReturnType<typeof createLocalStorage>;

const article = {
  kind: "article" as const,
  title: "مقاله با تصویر",
  slug: "",
  subtitle: "",
  author: "",
  excerpt: "",
  level: "intro" as const,
};
const doc = (text: string) => ({
  type: "doc",
  content: [{ type: "paragraph", content: [{ type: "text", text }] }],
});

async function filesIn(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true, recursive: true });
  return entries.filter((e) => e.isFile()).map((e) => e.name);
}

const upload = (data: Uint8Array, name = "file.bin", extra: { durationSec?: number } = {}) =>
  storeUpload(db, storage, ADMIN, { body: chunked(data), originalName: name, ...extra });

beforeAll(async () => {
  root = await mkdtemp(path.join(tmpdir(), "roshan-media-"));
  storage = createLocalStorage(root);
  await runMigrations("pglite:memory", db);
  await db.insert(users).values({ id: ADMIN, name: "مدیر", email: "a@x.local", role: "admin" });
}, 60_000);
afterAll(async () => {
  await conn.close();
  await rm(root, { recursive: true, force: true });
});

describe("storeUpload", () => {
  it("stores an image with its type and size taken from the bytes", async () => {
    const row = await upload(png(800, 1200), "C:\\fakepath\\جلد.PNG");
    expect(row).toMatchObject({
      kind: "image",
      mimeType: "image/png",
      width: 800,
      height: 1200,
      originalName: "جلد.PNG",
    });
    const [stored] = await db.select().from(media).where(eq(media.id, row.id));
    expect(stored!.storageKey).toMatch(new RegExp(`^\\d{4}/\\d{2}/${row.id}\\.png$`));
    expect(await filesIn(root)).toContain(`${row.id}.png`);
  });

  it("keeps a sane audio duration and drops a bogus one", async () => {
    expect(await upload(mp3(), "a.mp3", { durationSec: 125.4 })).toMatchObject({
      kind: "audio",
      durationSec: 125,
    });
    expect(await upload(mp3(), "b.mp3", { durationSec: -3 })).toMatchObject({ durationSec: null });
  });

  it("rejects unsupported files, whatever their name, and leaves nothing behind", async () => {
    const before = (await filesIn(root)).length;
    await expect(upload(bytes("<svg onload='x'>aaaaaaaaaa"), "cover.png")).rejects.toThrow(
      AdminRuleError,
    );
    expect(await filesIn(root)).toHaveLength(before);
  });

  it("stops an oversized file while streaming", async () => {
    const before = (await filesIn(root)).length;
    const big = new Uint8Array(5 * 1024 * 1024 + 10);
    big.set(png(10, 10));
    await expect(
      storeUpload(db, storage, ADMIN, { body: chunked(big, 64 * 1024), originalName: "big.png" }),
    ).rejects.toThrow(/حداکثر/);
    expect(await filesIn(root)).toHaveLength(before);
    await expect(
      storeUpload(db, storage, ADMIN, {
        body: chunked(png(1, 1)),
        originalName: "x.png",
        declaredSize: 50 * 1024 * 1024,
      }),
    ).rejects.toThrow(/حداکثر/);
  });

  it("never lets a key leave the storage folder", async () => {
    await expect(storage.save("../../evil.png", chunked(png(1, 1)))).rejects.toThrow();
    expect(() => storage.open("2026/12/../../x.png")).toThrow();
  });
});

describe("attaching media", () => {
  it("accepts only an image as cover", async () => {
    const audio = await upload(mp3(), "a.mp3");
    await expect(
      createContent(db, ADMIN, { ...article, coverMediaId: audio.id }),
    ).rejects.toMatchObject({ field: "coverMediaId" });
    const image = await upload(jpeg(600, 800), "c.jpg");
    const id = await createContent(db, ADMIN, { ...article, coverMediaId: image.id });
    expect((await mediaUsage(db, [image.id])).get(image.id)).toEqual([
      { id, title: article.title },
    ]);
  });

  it("requires alt text for a section image and checks kinds", async () => {
    const image = await upload(png(400, 300), "s.png");
    const audio = await upload(mp3(), "s.mp3");
    const id = await createContent(db, ADMIN, { ...article, slug: "with-media" });
    const [section] = await db
      .select()
      .from(contentSections)
      .where(eq(contentSections.contentId, id));
    const save = (m: Record<string, string | null>) =>
      updateSection(db, ADMIN, id, section!.id, { title: "بخش", body: doc("متن"), media: m });

    await expect(save({ imageMediaId: image.id, imageAlt: "" })).rejects.toMatchObject({
      field: "imageAlt",
    });
    await expect(save({ audioMediaId: image.id })).rejects.toMatchObject({
      field: "audioMediaId",
    });
    await save({
      imageMediaId: image.id,
      imageAlt: "نمودار",
      audioMediaId: audio.id,
      audioTitle: "خلاصه",
    });
    const [saved] = await db
      .select()
      .from(contentSections)
      .where(eq(contentSections.id, section!.id));
    expect(saved).toMatchObject({
      imageAlt: "نمودار",
      audioTitle: "خلاصه",
      audioMediaId: audio.id,
    });

    // Removing the image clears its texts too.
    await save({ imageMediaId: null, imageAlt: "نمودار", audioMediaId: audio.id });
    const [cleared] = await db
      .select()
      .from(contentSections)
      .where(eq(contentSections.id, section!.id));
    expect(cleared).toMatchObject({ imageMediaId: null, imageAlt: "", imageCaption: "" });
  });
});

describe("access and deletion", () => {
  it("shows a draft's files only to admins, and published ones to everyone signed in", async () => {
    const image = await upload(png(300, 400), "p.png");
    const id = await createContent(db, ADMIN, {
      ...article,
      slug: "access",
      coverMediaId: image.id,
    });
    const [section] = await db
      .select()
      .from(contentSections)
      .where(eq(contentSections.contentId, id));
    await updateSection(db, ADMIN, id, section!.id, { title: "بخش", body: doc("متن") });

    expect(await getViewableMedia(db, image.id, { role: "user" })).toBeNull();
    expect(await getViewableMedia(db, image.id, { role: "admin" })).not.toBeNull();
    await setContentStatus(db, ADMIN, id, "published");
    expect(await getViewableMedia(db, image.id, { role: "user" })).toMatchObject({
      mimeType: "image/png",
    });
    const orphan = await upload(png(1, 1), "o.png");
    expect(await getViewableMedia(db, orphan.id, { role: "user" })).toBeNull();
  });

  it("deletes only unused files, with their bytes", async () => {
    const image = await upload(png(200, 200), "d.png");
    const id = await createContent(db, ADMIN, { ...article, slug: "del", coverMediaId: image.id });
    await expect(deleteMedia(db, storage, ADMIN, image.id)).rejects.toThrow(AdminRuleError);

    await updateContent(db, ADMIN, id, { ...article, slug: "del", coverMediaId: null });
    expect((await listMedia(db, { unused: true })).map((m) => m.id)).toContain(image.id);
    await deleteMedia(db, storage, ADMIN, image.id);
    expect(await db.select().from(media).where(eq(media.id, image.id))).toHaveLength(0);
    expect(await filesIn(root)).not.toContain(`${image.id}.png`);
  });
});
