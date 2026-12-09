import {
  BookCheck,
  Clock,
  FilePen,
  FileText,
  Route as RouteIcon,
  UserPlus,
  Users,
  Zap,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { ComponentType } from "react";
import { PageHeader } from "@/components/admin/admin-shell";
import { Card } from "@/components/ui/card";
import { KIND_LABEL } from "@/lib/labels";
import { formatNumber, toPersianDigits } from "@/lib/persian";
import { durationParts } from "@/lib/time";
import { db } from "@/server/db";
import { AUDIT_LABEL, recentAudit } from "@/server/services/admin/audit";
import { getAdminStats } from "@/server/services/admin/stats";

export const metadata: Metadata = { title: { absolute: "داشبورد | پنل مدیریت" } };

const timeFmt = new Intl.DateTimeFormat("fa-IR", {
  timeZone: "Asia/Tehran",
  month: "long",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function Stat({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
  href?: "/admin/users" | "/admin/contents" | "/admin/tracks" | "/admin/contents?status=draft";
}) {
  const body = (
    <>
      <Icon className="size-5 text-muted-foreground" aria-hidden />
      <p className="mt-3 figures text-2xl font-black">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </>
  );
  const cls = "block rounded-xl border bg-surface p-4 shadow-card";
  return href ? (
    <Link href={href} className={`${cls} hover:border-border-strong`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

function metaTitle(meta: unknown) {
  if (meta && typeof meta === "object") {
    const m = meta as Record<string, unknown>;
    const t = m.title ?? m.name;
    if (typeof t === "string") return t;
  }
  return null;
}

export default async function AdminDashboard() {
  const [s, feed] = await Promise.all([getAdminStats(db), recentAudit(db, 15)]);
  const reading = durationParts(s.readingSeconds);

  return (
    <div className="space-y-6">
      <PageHeader title="داشبورد" description="نمای کلی کاربران، محتوا و فعالیت‌های اخیر مدیران" />

      <section aria-label="آمار" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={Users} label="کاربران" value={formatNumber(s.usersTotal)} href="/admin/users" />
        <Stat icon={UserPlus} label="عضو تازه در ۷ روز" value={formatNumber(s.usersNew)} />
        <Stat icon={Zap} label="کاربر فعال در ۷ روز" value={formatNumber(s.activeWeek)} />
        <Stat icon={Clock} label={`کل زمان مطالعه (${reading.unit})`} value={reading.value} />
        <Stat
          icon={FileText}
          label="محتوای منتشرشده"
          value={formatNumber(s.published)}
          href="/admin/contents"
        />
        <Stat
          icon={FilePen}
          label="پیش‌نویس"
          value={formatNumber(s.drafts)}
          href="/admin/contents?status=draft"
        />
        <Stat
          icon={RouteIcon}
          label="مسیر منتشرشده"
          value={formatNumber(s.tracksPublished)}
          href="/admin/tracks"
        />
        <Stat icon={BookCheck} label="مطالعه تمام‌شده" value={formatNumber(s.completions)} />
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="space-y-3 p-4 sm:p-6">
          <h2 className="font-black">پرخواننده‌ترین‌ها</h2>
          {s.topContents.length === 0 ? (
            <p className="text-sm text-muted-foreground">هنوز کسی مطالعه‌ای را تمام نکرده است.</p>
          ) : (
            <ol className="divide-y">
              {s.topContents.map((c, i) => (
                <li key={c.id}>
                  <Link
                    href={`/admin/contents/${c.id}`}
                    className="flex min-h-12 items-center gap-3 py-2 hover:text-primary"
                  >
                    <span className="w-5 figures text-sm text-muted-foreground">
                      {toPersianDigits(i + 1)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold">{c.title}</span>
                      <span className="text-xs text-muted-foreground">{KIND_LABEL[c.kind]}</span>
                    </span>
                    <span className="shrink-0 figures text-sm text-muted-foreground">
                      {formatNumber(c.n)} نفر
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </Card>

        <Card className="space-y-3 p-4 sm:p-6">
          <h2 className="font-black">فعالیت مدیران</h2>
          {feed.length === 0 ? (
            <p className="text-sm text-muted-foreground">هنوز تغییری ثبت نشده است.</p>
          ) : (
            <ol className="divide-y">
              {feed.map((e) => {
                const title = metaTitle(e.meta);
                return (
                  <li key={e.id} className="py-2.5 text-sm">
                    <p>
                      <span className="font-bold">
                        {e.actorName ?? (e.entityType === "system" ? "سامانه" : "مدیر حذف‌شده")}
                      </span>{" "}
                      {AUDIT_LABEL[e.action] ?? e.action}
                      {title && <span className="font-bold">: «{title}»</span>}
                    </p>
                    <time
                      dateTime={e.createdAt.toISOString()}
                      className="text-xs text-muted-foreground"
                    >
                      {timeFmt.format(e.createdAt)}
                    </time>
                  </li>
                );
              })}
            </ol>
          )}
        </Card>
      </div>
    </div>
  );
}
