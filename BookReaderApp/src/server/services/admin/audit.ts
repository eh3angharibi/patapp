import "server-only";
import { desc, eq } from "drizzle-orm";
import type { Db } from "@/server/db/client";
import { auditLog, users } from "@/server/db/schema";

/** Database handle or an open transaction. */
export type Tx = Db | Parameters<Parameters<Db["transaction"]>[0]>[0];

/** Records an admin change. Call inside the same transaction as the change. */
export async function audit(
  db: Tx,
  actorId: string,
  action: string,
  entity: { type: string; id?: string | null },
  meta: Record<string, unknown> = {},
) {
  await db.insert(auditLog).values({
    actorId,
    action,
    entityType: entity.type,
    entityId: entity.id ?? null,
    meta,
  });
}

export async function recentAudit(db: Db, limit = 15) {
  return db
    .select({
      id: auditLog.id,
      action: auditLog.action,
      entityType: auditLog.entityType,
      entityId: auditLog.entityId,
      meta: auditLog.meta,
      createdAt: auditLog.createdAt,
      actorName: users.name,
    })
    .from(auditLog)
    .leftJoin(users, eq(users.id, auditLog.actorId))
    .orderBy(desc(auditLog.createdAt))
    .limit(limit);
}

/** Persian labels for the activity feed. */
export const AUDIT_LABEL: Record<string, string> = {
  "content.create": "محتوا ساخت",
  "content.update": "محتوا را ویرایش کرد",
  "content.publish": "محتوا را منتشر کرد",
  "content.unpublish": "محتوا را از انتشار خارج کرد",
  "content.delete": "محتوا را حذف کرد",
  "section.create": "بخش افزود",
  "section.update": "بخش را ویرایش کرد",
  "section.move": "ترتیب بخش‌ها را تغییر داد",
  "section.delete": "بخش را حذف کرد",
  "track.create": "مسیر ساخت",
  "track.update": "مسیر را ویرایش کرد",
  "track.publish": "مسیر را منتشر کرد",
  "track.unpublish": "مسیر را از انتشار خارج کرد",
  "track.delete": "مسیر را حذف کرد",
  "track.move": "ترتیب مسیرها را تغییر داد",
  "step.add": "گام افزود",
  "step.update": "یادداشت گام را ویرایش کرد",
  "step.move": "ترتیب گام‌ها را تغییر داد",
  "step.remove": "گام را حذف کرد",
  "user.role": "نقش کاربر را تغییر داد",
  "user.ban": "کاربر را مسدود کرد",
  "user.unban": "کاربر را از مسدودی خارج کرد",
  "media.upload": "فایل بارگذاری کرد",
  "media.delete": "فایل را حذف کرد",
  "seed.sample": "محتوای نمونه را افزود",
};
