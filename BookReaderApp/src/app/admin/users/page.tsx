import { Search, UserX } from "lucide-react";
import type { Metadata, Route } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/admin/admin-shell";
import { ActionForm } from "@/components/admin/action-form";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { formatNumber, toPersianDigits } from "@/lib/persian";
import { formatDuration, persianDate } from "@/lib/time";
import { cn } from "@/lib/utils";
import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";
import { listUsers } from "@/server/services/admin/users";
import { setBannedAction, setRoleAction } from "./actions";

export const metadata: Metadata = { title: "کاربران" };

type SP = { q?: string; role?: string };

const FILTERS = [
  { label: "همه", role: undefined },
  { label: "مدیران", role: "admin" },
  { label: "کاربران", role: "user" },
] as const;

export default async function UsersPage({ searchParams }: { searchParams: Promise<SP> }) {
  const { user: me } = await requireAdmin();
  const sp = await searchParams;
  const role = sp.role === "admin" || sp.role === "user" ? sp.role : undefined;
  const q = sp.q?.slice(0, 100);
  const items = await listUsers(db, { q, role });

  const href = (r?: string) => {
    const s = new URLSearchParams({ ...(q ? { q } : {}), ...(r ? { role: r } : {}) });
    return `/admin/users${s.size ? `?${s}` : ""}` as Route;
  };

  return (
    <div className="space-y-5">
      <PageHeader title="کاربران" description="آخرین ۱۰۰ کاربر؛ برای یافتن دیگران جستجو کنید." />

      <form role="search" className="relative">
        <Search className="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="نام یا شماره موبایل"
          aria-label="جستجو"
          className="ps-10"
        />
        {role && <input type="hidden" name="role" value={role} />}
      </form>

      <nav aria-label="فیلتر" className="flex gap-2">
        {FILTERS.map((f) => {
          const active = f.role === role;
          return (
            <Link
              key={f.label}
              href={href(f.role)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-11 shrink-0 items-center rounded-full border px-4 text-sm",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-surface text-muted-foreground",
              )}
            >
              {f.label}
            </Link>
          );
        })}
      </nav>

      {items.length === 0 ? (
        <EmptyState
          icon={UserX}
          title="کاربری پیدا نشد"
          description="عبارت جستجو یا فیلتر را تغییر دهید."
        />
      ) : (
        <ul className="space-y-2">
          {items.map((u) => {
            const self = u.id === me.id;
            const isAdmin = u.role === "admin";
            return (
              <li key={u.id} className="space-y-3 rounded-xl border bg-surface p-3 shadow-card">
                <div className="flex items-center gap-3">
                  <Avatar name={u.name} />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate font-bold">{u.name}</span>
                      {isAdmin && <Badge variant="primary">مدیر</Badge>}
                      {u.banned && <Badge variant="danger">مسدود</Badge>}
                      {self && <Badge variant="outline">شما</Badge>}
                    </p>
                    <p className="figures text-sm text-muted-foreground" dir="ltr">
                      {u.phoneNumber ? toPersianDigits(u.phoneNumber) : "—"}
                    </p>
                  </div>
                </div>
                <dl className="grid grid-cols-3 gap-2 text-center text-xs">
                  {[
                    [
                      "آخرین فعالیت",
                      u.lastActive ? persianDate(new Date(`${u.lastActive}T12:00:00Z`)) : "—",
                    ],
                    ["زمان مطالعه", u.seconds ? formatDuration(u.seconds) : "—"],
                    ["تمام‌شده", formatNumber(u.completed)],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-lg bg-surface-sunken p-2">
                      <dt className="text-muted-foreground">{label}</dt>
                      <dd className="mt-0.5 font-bold text-foreground">{value}</dd>
                    </div>
                  ))}
                </dl>
                {!self && (
                  <div className="flex flex-wrap gap-2">
                    <ActionForm action={setRoleAction.bind(null, u.id, isAdmin ? "user" : "admin")}>
                      <ConfirmSubmit
                        message={
                          isAdmin
                            ? `دسترسی مدیر از «${u.name}» گرفته شود؟`
                            : `«${u.name}» مدیر شود؟ به همه بخش‌های پنل دسترسی خواهد داشت.`
                        }
                        variant="secondary"
                        className="flex-1 sm:flex-none"
                        disabled={u.banned}
                      >
                        {isAdmin ? "گرفتن نقش مدیر" : "مدیر کردن"}
                      </ConfirmSubmit>
                    </ActionForm>
                    <ActionForm action={setBannedAction.bind(null, u.id, !u.banned)}>
                      <ConfirmSubmit
                        message={
                          u.banned
                            ? `«${u.name}» از مسدودی خارج شود؟`
                            : `«${u.name}» مسدود شود؟ همه نشست‌هایش بسته می‌شود.`
                        }
                        variant={u.banned ? "secondary" : "ghost"}
                        className={cn("flex-1 sm:flex-none", !u.banned && "text-danger")}
                        disabled={isAdmin}
                      >
                        {u.banned ? "رفع مسدودی" : "مسدود کردن"}
                      </ConfirmSubmit>
                    </ActionForm>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
