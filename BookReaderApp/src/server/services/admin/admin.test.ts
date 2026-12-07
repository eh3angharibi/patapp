import { asc, eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { openDatabase } from "@/server/db/client";
import { runMigrations } from "@/server/db/migrate";
import {
  auditLog,
  contentSections,
  contents,
  sessions,
  trackSteps,
  users,
} from "@/server/db/schema";
import { getReadable, getTrack } from "@/server/services/learning";
import { recentAudit } from "./audit";
import {
  addSection,
  createContent,
  deleteSection,
  getContentForEdit,
  listContents,
  moveSection,
  setContentStatus,
  updateContent,
  updateSection,
} from "./contents";
import { AdminRuleError } from "./errors";
import { getAdminStats } from "./stats";
import {
  addStep,
  createTrack,
  getTrackForEdit,
  listTracksAdmin,
  moveStep,
  moveTrack,
  removeStep,
  setTrackStatus,
  updateTrack,
} from "./tracks";
import { listUsers, setUserBanned, setUserRole } from "./users";

const conn = openDatabase("pglite:memory");
const db = conn.db;
const ADMIN = "admin-1";

const doc = (text: string) => ({
  type: "doc",
  content: [{ type: "paragraph", content: [{ type: "text", text }] }],
});
const article = {
  kind: "article" as const,
  title: "مقاله آزمایشی",
  slug: "",
  subtitle: "",
  author: "",
  excerpt: "",
  level: "intro" as const,
};
const track = {
  kind: "category" as const,
  title: "مسیر آزمایشی",
  slug: "",
  tagline: "",
  description: "",
  icon: "compass",
  tone: "navy",
};

beforeAll(async () => {
  await runMigrations("pglite:memory", db);
  await db.insert(users).values([
    { id: ADMIN, name: "مدیر", email: "a@x.local", role: "admin" },
    { id: "u2", name: "سارا", email: "u2@x.local", phoneNumber: "09121234567" },
  ]);
}, 60_000);
afterAll(() => conn.close());

const sectionsOf = (contentId: string) =>
  db
    .select({ id: contentSections.id, title: contentSections.title })
    .from(contentSections)
    .where(eq(contentSections.contentId, contentId))
    .orderBy(asc(contentSections.position));

describe("contents", () => {
  it("creates a draft with one empty section and a generated slug", async () => {
    const id = await createContent(db, ADMIN, article);
    const edit = (await getContentForEdit(db, id))!;
    expect(edit.content).toMatchObject({ status: "draft", author: null });
    expect(edit.content.slug).toMatch(/^article-[0-9a-f]{8}$/);
    expect(edit.sections).toHaveLength(1);
  });

  it("rejects a taken slug with a field error", async () => {
    await createContent(db, ADMIN, { ...article, slug: "taken" });
    await expect(createContent(db, ADMIN, { ...article, slug: "taken" })).rejects.toMatchObject({
      field: "slug",
    });
  });

  it("publishes only when every section has text, and keeps sections ordered", async () => {
    const id = await createContent(db, ADMIN, { ...article, slug: "pub-test" });
    await expect(setContentStatus(db, ADMIN, id, "published")).rejects.toThrow(AdminRuleError);

    const [first] = await sectionsOf(id);
    await updateSection(db, ADMIN, id, first!.id, { title: "یک", body: doc("متن اول") });
    const second = await addSection(db, ADMIN, id, "دو");
    await expect(setContentStatus(db, ADMIN, id, "published")).rejects.toThrow(AdminRuleError);
    await updateSection(db, ADMIN, id, second, {
      title: "دو",
      body: { ...doc("متن دوم"), content: [...doc("متن دوم").content, { type: "image" }] },
    });
    await setContentStatus(db, ADMIN, id, "published");
    expect(await getReadable(db, "pub-test", ADMIN)).not.toBeNull();

    await moveSection(db, ADMIN, id, second, "up");
    expect((await sectionsOf(id)).map((s) => s.title)).toEqual(["دو", "یک"]);
    await moveSection(db, ADMIN, id, second, "up"); // already first: no-op
    expect((await sectionsOf(id)).map((s) => s.title)).toEqual(["دو", "یک"]);

    // Sanitized on save: the image node is gone.
    const [stored] = await db.select().from(contentSections).where(eq(contentSections.id, second));
    expect(JSON.stringify(stored!.body)).not.toContain("image");

    // A published content's section cannot be emptied.
    await expect(
      updateSection(db, ADMIN, id, second, { title: "دو", body: doc("") }),
    ).rejects.toThrow(AdminRuleError);

    await deleteSection(db, ADMIN, id, second);
    await expect(deleteSection(db, ADMIN, id, first!.id)).rejects.toThrow(AdminRuleError);
  });

  it("updates metadata, keeps the slug when left empty, and lists with filters", async () => {
    const id = await createContent(db, ADMIN, { ...article, slug: "keep-me" });
    await updateContent(db, ADMIN, id, { ...article, title: "عنوان تازه", author: "نویسنده" });
    const [row] = await db.select().from(contents).where(eq(contents.id, id));
    expect(row).toMatchObject({ slug: "keep-me", title: "عنوان تازه", author: "نویسنده" });
    expect((await listContents(db, { q: "تازه" })).map((c) => c.id)).toEqual([id]);
    expect(
      (await listContents(db, { status: "published" })).every((c) => c.status === "published"),
    ).toBe(true);
  });
});

describe("tracks", () => {
  it("builds a path, orders steps, and publishes it for learners", async () => {
    const t = await createTrack(db, ADMIN, { ...track, slug: "admin-path" });
    await expect(setTrackStatus(db, ADMIN, t, "published")).rejects.toThrow(AdminRuleError);

    const [pub] = await db.select().from(contents).where(eq(contents.slug, "pub-test"));
    const [draft] = await db.select().from(contents).where(eq(contents.slug, "keep-me"));
    await addStep(db, ADMIN, t, pub!.id, "اول");
    await addStep(db, ADMIN, t, draft!.id, "دوم");
    await expect(addStep(db, ADMIN, t, pub!.id, "")).rejects.toThrow(AdminRuleError);

    let edit = (await getTrackForEdit(db, t))!;
    expect(edit.steps.map((s) => s.note)).toEqual(["اول", "دوم"]);
    expect(edit.available.some((c) => c.id === pub!.id)).toBe(false);
    await moveStep(db, ADMIN, t, edit.steps[1]!.id, "up");
    edit = (await getTrackForEdit(db, t))!;
    expect(edit.steps.map((s) => s.note)).toEqual(["دوم", "اول"]);

    await setTrackStatus(db, ADMIN, t, "published");
    // Learners only see published contents in the path.
    const learner = (await getTrack(db, "admin-path", ADMIN))!;
    expect(learner.steps.map((s) => s.slug)).toEqual(["pub-test"]);

    await removeStep(db, ADMIN, t, edit.steps[0]!.id);
    await expect(removeStep(db, ADMIN, t, edit.steps[1]!.id)).rejects.toThrow(AdminRuleError);
    const [left] = await db
      .select({ n: trackSteps.id })
      .from(trackSteps)
      .where(eq(trackSteps.trackId, t));
    expect(left).toBeDefined();
  });

  it("reorders tracks within a kind and moves a track to the end of the other kind", async () => {
    const a = await createTrack(db, ADMIN, { ...track, title: "الف" });
    const b = await createTrack(db, ADMIN, { ...track, title: "ب" });
    await moveTrack(db, ADMIN, b, "up");
    let titles = (await listTracksAdmin(db))
      .filter((x) => x.kind === "category")
      .map((x) => x.title);
    expect(titles.indexOf("ب")).toBeLessThan(titles.indexOf("الف"));

    await updateTrack(db, ADMIN, a, { ...track, title: "الف", kind: "style" });
    titles = (await listTracksAdmin(db)).filter((x) => x.kind === "style").map((x) => x.title);
    expect(titles.at(-1)).toBe("الف");
  });
});

describe("users", () => {
  it("finds users by Persian-digit phone and changes roles", async () => {
    expect((await listUsers(db, { q: "۰۹۱۲۱۲۳" })).map((u) => u.id)).toEqual(["u2"]);
    await setUserRole(db, ADMIN, "u2", "admin");
    expect((await listUsers(db, { role: "admin" })).map((u) => u.id).sort()).toEqual(
      [ADMIN, "u2"].sort(),
    );
    await expect(setUserBanned(db, ADMIN, "u2", true)).rejects.toThrow(AdminRuleError);
    await setUserRole(db, ADMIN, "u2", "user");
  });

  it("refuses changes to your own account", async () => {
    await expect(setUserRole(db, ADMIN, ADMIN, "user")).rejects.toThrow(AdminRuleError);
    await expect(setUserBanned(db, ADMIN, ADMIN, true)).rejects.toThrow(AdminRuleError);
  });

  it("ends sessions on ban", async () => {
    await db.insert(sessions).values({
      id: "s1",
      token: "t1",
      userId: "u2",
      expiresAt: new Date(Date.now() + 86_400_000),
    });
    await setUserBanned(db, ADMIN, "u2", true);
    expect(await db.select().from(sessions).where(eq(sessions.userId, "u2"))).toHaveLength(0);
    const [u] = await listUsers(db, { q: "سارا" });
    expect(u!.banned).toBe(true);
    await setUserBanned(db, ADMIN, "u2", false);
  });
});

describe("audit and stats", () => {
  it("records every change with its actor", async () => {
    const feed = await recentAudit(db, 100);
    expect(feed.length).toBeGreaterThan(10);
    expect(feed.every((e) => e.actorName === "مدیر")).toBe(true);
    const actions = new Set(
      (await db.select({ a: auditLog.action }).from(auditLog)).map((r) => r.a),
    );
    for (const a of [
      "content.create",
      "content.publish",
      "section.move",
      "track.publish",
      "step.add",
      "user.role",
      "user.ban",
    ]) {
      expect(actions.has(a)).toBe(true);
    }
  });

  it("summarizes the platform", async () => {
    const stats = await getAdminStats(db);
    expect(stats).toMatchObject({ usersTotal: 2, published: 1, tracksPublished: 1 });
    expect(stats.drafts).toBeGreaterThan(0);
  });
});
