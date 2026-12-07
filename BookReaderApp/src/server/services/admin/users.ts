import "server-only";
import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import type { Db } from "@/server/db/client";
import { activityDays, contentProgress, sessions, users } from "@/server/db/schema";
import { toEnglishDigits } from "@/lib/persian";
import { audit } from "./audit";
import { AdminRuleError, NotFoundError } from "./errors";

export async function listUsers(db: Db, opts: { q?: string; role?: "user" | "admin" } = {}) {
  const q = toEnglishDigits(opts.q?.trim() ?? "");
  return db
    .select({
      id: users.id,
      name: users.name,
      phoneNumber: users.phoneNumber,
      phoneNumberVerified: users.phoneNumberVerified,
      role: users.role,
      banned: users.banned,
      createdAt: users.createdAt,
      lastActive: sql<
        string | null
      >`(select max(${activityDays.day}) from ${activityDays} where ${activityDays.userId} = "users"."id")`,
      seconds: sql<number>`(select coalesce(sum(${activityDays.seconds}), 0) from ${activityDays} where ${activityDays.userId} = "users"."id")::int`,
      completed: sql<number>`(select count(*) from ${contentProgress} where ${contentProgress.userId} = "users"."id" and ${contentProgress.completedAt} is not null)::int`,
    })
    .from(users)
    .where(
      and(
        opts.role ? eq(users.role, opts.role) : undefined,
        q ? or(ilike(users.name, `%${q}%`), ilike(users.phoneNumber, `%${q}%`)) : undefined,
      ),
    )
    .orderBy(desc(users.createdAt))
    .limit(100);
}

async function getTarget(db: Db, actorId: string, userId: string) {
  if (actorId === userId)
    throw new AdminRuleError("نقش یا وضعیت حساب خودتان را از اینجا نمی‌توانید تغییر دهید");
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user) throw new NotFoundError();
  return user;
}

export async function setUserRole(db: Db, actorId: string, userId: string, role: "user" | "admin") {
  const user = await getTarget(db, actorId, userId);
  if (user.role === role) return;
  await db.transaction(async (tx) => {
    await tx.update(users).set({ role }).where(eq(users.id, userId));
    await audit(tx, actorId, "user.role", { type: "user", id: userId }, { name: user.name, role });
  });
}

/** Banning also ends every session of the user, so it applies at once. */
export async function setUserBanned(db: Db, actorId: string, userId: string, banned: boolean) {
  const user = await getTarget(db, actorId, userId);
  if (banned && user.role === "admin") {
    throw new AdminRuleError("ابتدا نقش مدیر را از این کاربر بگیرید");
  }
  await db.transaction(async (tx) => {
    await tx
      .update(users)
      .set({ banned, banReason: banned ? "admin" : null, banExpires: null })
      .where(eq(users.id, userId));
    if (banned) await tx.delete(sessions).where(eq(sessions.userId, userId));
    await audit(
      tx,
      actorId,
      banned ? "user.ban" : "user.unban",
      { type: "user", id: userId },
      {
        name: user.name,
      },
    );
  });
}
