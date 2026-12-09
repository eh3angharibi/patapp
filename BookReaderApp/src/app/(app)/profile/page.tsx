import {
  Bookmark,
  BookOpenText,
  CalendarCheck2,
  ChevronLeft,
  Clock3,
  Flame,
  LayoutDashboard,
  Newspaper,
  Pencil,
  PlayCircle,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SignOutButton } from "@/components/layout/sign-out-button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { WeekChart } from "@/components/learn/week-chart";
import { RoleModelAvatar } from "@/components/learn/role-model-avatar";
import { WeekStrip } from "@/components/learn/week-strip";
import { PageHeader } from "@/components/shell/app-bar";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { toPersianDigits } from "@/lib/persian";
import { roleModel } from "@/lib/role-models";
import { durationParts } from "@/lib/time";
import { cn } from "@/lib/utils";
import { isAdminUser } from "@/lib/admin-access";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { getLearnerReport } from "@/server/services/learning";
import { getRoleModelPhotos } from "@/server/services/role-models";
import { getOnboarding } from "@/server/services/users";

export const metadata: Metadata = { title: "پروفایل" };

function Stat({
  icon: Icon,
  value,
  unit,
  label,
  className,
}: {
  icon: LucideIcon;
  value: string;
  unit?: string;
  label: string;
  className?: string;
}) {
  return (
    <div className="space-y-2 rounded-2xl bg-surface p-4 shadow-soft">
      <span className={cn("grid size-9 place-items-center rounded-xl", className)}>
        <Icon className="size-[1.125rem]" aria-hidden />
      </span>
      <p className="flex items-baseline gap-1">
        <span className="figures text-2xl font-black">{value}</span>
        {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
      </p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

export default async function ProfilePage() {
  const { user } = await requireUser();
  const [report, { roleModels }, photos] = await Promise.all([
    getLearnerReport(db, user.id),
    getOnboarding(user.id),
    getRoleModelPhotos(db),
  ]);
  const models = roleModels.map(roleModel).filter((m) => m !== undefined);
  const total = durationParts(report.totalSeconds);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="پروفایل" className="lg:hidden" />

      <section className="flex flex-col items-center gap-3 pt-2 text-center">
        <Avatar name={user.name} className="size-20 text-3xl shadow-soft" />
        <div className="space-y-1">
          <h2 className="text-xl font-black">{user.name}</h2>
          <p className="figures text-sm text-muted-foreground" dir="ltr">
            {toPersianDigits(user.phoneNumber ?? "")}
          </p>
        </div>
        {(isAdminUser(user) || !user.phoneNumberVerified) && (
          <div className="flex flex-wrap justify-center gap-1.5">
            {isAdminUser(user) && (
              <Badge variant="primary">
                <ShieldCheck /> مدیر سامانه
              </Badge>
            )}
            {!user.phoneNumberVerified && <Badge variant="highlight">شماره تأییدنشده</Badge>}
          </div>
        )}
      </section>

      <section aria-label="آمار مطالعه" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat
          icon={Flame}
          value={toPersianDigits(report.streak)}
          unit="روز"
          label="روزهای پیاپی"
          className="bg-highlight-soft text-highlight-soft-foreground"
        />
        <Stat
          icon={Clock3}
          value={total.value}
          unit={total.unit}
          label="زمان کل مطالعه"
          className="bg-primary-soft text-primary-soft-foreground"
        />
        <Stat
          icon={BookOpenText}
          value={toPersianDigits(report.booksDone)}
          label="کتاب خوانده‌شده"
          className="bg-success-soft text-success-soft-foreground"
        />
        <Stat
          icon={Newspaper}
          value={toPersianDigits(report.articlesDone)}
          label="مقاله خوانده‌شده"
          className="bg-surface-sunken text-muted-foreground"
        />
      </section>

      <WeekStrip week={report.week} weekSeconds={report.weekSeconds} />

      <section
        aria-labelledby="models"
        className="space-y-3 rounded-2xl bg-surface p-4 shadow-soft"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 id="models" className="font-black">
            الگوهای مدیریتی من
          </h2>
          <Link
            href="/intro?edit=1"
            className="-me-2 flex h-9 items-center gap-1 rounded-full px-3 text-sm font-bold text-primary active:bg-primary-soft"
          >
            <Pencil className="size-3.5" aria-hidden /> {models.length ? "تغییر" : "انتخاب"}
          </Link>
        </div>
        {models.length ? (
          <ul className="-mx-4 no-scrollbar flex gap-4 overflow-x-auto px-4">
            {models.map((m) => (
              <li
                key={m.id}
                className="flex w-16 shrink-0 flex-col items-center gap-1.5 text-center"
              >
                <RoleModelAvatar model={m} photo={photos[m.id]} className="size-14 text-base" />
                <span className="line-clamp-2 text-[0.7rem] leading-4 font-bold">{m.name}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm leading-6 text-muted-foreground">
            چند مدیر را به‌عنوان الگو انتخاب کنید تا صفحه خانه بر اساس سبک آن‌ها چیده شود.
          </p>
        )}
      </section>

      <section aria-labelledby="week" className="space-y-3 rounded-2xl bg-surface p-4 shadow-soft">
        <div className="flex items-baseline justify-between">
          <h2 id="week" className="font-black">
            هفت روز اخیر
          </h2>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <CalendarCheck2 className="size-3.5" aria-hidden />
            {toPersianDigits(report.activeDays)} روز فعال تا امروز
          </span>
        </div>
        <WeekChart week={report.week} />
      </section>

      <section
        aria-label="تنظیمات"
        className="overflow-hidden rounded-2xl bg-surface p-1.5 shadow-soft"
      >
        <Link
          href="/intro?replay=1"
          className="flex h-12 items-center gap-3 rounded-xl px-3 hover:bg-surface-sunken active:bg-surface-sunken"
        >
          <PlayCircle className="size-5 text-muted-foreground" aria-hidden />
          <span className="flex-1">دیدن دوباره معرفی پات</span>
          <ChevronLeft className="size-5 text-muted-foreground" aria-hidden />
        </Link>
        <Link
          href="/saved"
          className="flex h-12 items-center gap-3 rounded-xl px-3 hover:bg-surface-sunken active:bg-surface-sunken"
        >
          <Bookmark className="size-5 text-muted-foreground" aria-hidden />
          <span className="flex-1">نشان‌شده‌ها</span>
          <span className="figures text-sm text-muted-foreground">
            {toPersianDigits(report.bookmarks)}
          </span>
          <ChevronLeft className="size-5 text-muted-foreground" aria-hidden />
        </Link>
        {isAdminUser(user) && (
          <Link
            href="/admin"
            className="flex h-12 items-center gap-3 rounded-xl px-3 hover:bg-surface-sunken active:bg-surface-sunken"
          >
            <LayoutDashboard className="size-5 text-muted-foreground" aria-hidden />
            <span className="flex-1">پنل مدیریت</span>
            <ChevronLeft className="size-5 text-muted-foreground" aria-hidden />
          </Link>
        )}
        <ThemeToggle withLabel className="h-12 rounded-xl px-3 font-normal text-foreground" />
      </section>

      <SignOutButton />
    </div>
  );
}
