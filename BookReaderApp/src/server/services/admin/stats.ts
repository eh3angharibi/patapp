import "server-only";
import { and, count, desc, eq, gte, isNotNull, sql } from "drizzle-orm";
import type { Db } from "@/server/db/client";
import { activityDays, contentProgress, contents, tracks, users } from "@/server/db/schema";
import { addDays, tehranDay } from "@/lib/time";
import { ACTIVE_DAY_SECONDS } from "@/server/services/learning";

export async function getAdminStats(db: Db, now = new Date()) {
  const weekStart = addDays(tehranDay(now), -6);
  const weekAgo = new Date(now.getTime() - 7 * 86_400_000);

  const [
    [usersTotal],
    [usersNew],
    [activeWeek],
    [readingTime],
    contentByStatus,
    [tracksPublished],
    [completionsTotal],
    topContents,
  ] = await Promise.all([
    db.select({ n: count() }).from(users),
    db.select({ n: count() }).from(users).where(gte(users.createdAt, weekAgo)),
    db
      .select({ n: sql<number>`count(distinct ${activityDays.userId})::int` })
      .from(activityDays)
      .where(and(gte(activityDays.day, weekStart), gte(activityDays.seconds, ACTIVE_DAY_SECONDS))),
    db
      .select({ s: sql<number>`coalesce(sum(${activityDays.seconds}), 0)::int` })
      .from(activityDays),
    db.select({ status: contents.status, n: count() }).from(contents).groupBy(contents.status),
    db.select({ n: count() }).from(tracks).where(eq(tracks.status, "published")),
    db.select({ n: count() }).from(contentProgress).where(isNotNull(contentProgress.completedAt)),
    db
      .select({
        id: contents.id,
        title: contents.title,
        kind: contents.kind,
        n: sql<number>`count(${contentProgress.completedAt})::int`,
      })
      .from(contents)
      .innerJoin(contentProgress, eq(contentProgress.contentId, contents.id))
      .groupBy(contents.id)
      .orderBy(desc(sql`count(${contentProgress.completedAt})`))
      .limit(5),
  ]);

  return {
    usersTotal: usersTotal?.n ?? 0,
    usersNew: usersNew?.n ?? 0,
    activeWeek: activeWeek?.n ?? 0,
    readingSeconds: readingTime?.s ?? 0,
    published: contentByStatus.find((r) => r.status === "published")?.n ?? 0,
    drafts: contentByStatus.find((r) => r.status === "draft")?.n ?? 0,
    tracksPublished: tracksPublished?.n ?? 0,
    completions: completionsTotal?.n ?? 0,
    topContents: topContents.filter((c) => c.n > 0),
  };
}
