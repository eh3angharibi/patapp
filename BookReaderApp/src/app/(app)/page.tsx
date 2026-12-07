import {
  ArrowLeft,
  BookOpenText,
  Bookmark,
  CalendarCheck2,
  Clock3,
  Flame,
  Newspaper,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { ContentThumb } from "@/components/learn/content-row";
import { StatTile } from "@/components/learn/stat-tile";
import { TrackCard } from "@/components/learn/track-card";
import { WeekChart } from "@/components/learn/week-chart";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { KIND_LABEL } from "@/lib/labels";
import { toPersianDigits } from "@/lib/persian";
import { durationParts, formatDuration, persianDate } from "@/lib/time";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { getContinueReading, getLearnerReport, listTracks } from "@/server/services/learning";

function SectionHeading({
  title,
  description,
  id,
}: {
  title: string;
  description: string;
  id: string;
}) {
  return (
    <div className="space-y-1">
      <h2 id={id} className="text-lg font-black">
        {title}
      </h2>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

function Section({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="space-y-4">
      {children}
    </section>
  );
}

export default async function DashboardPage() {
  const { user } = await requireUser();
  const [report, current, { categories, styles }] = await Promise.all([
    getLearnerReport(db, user.id),
    getContinueReading(db, user.id),
    listTracks(db, user.id),
  ]);
  const firstName = user.name.split(" ")[0];
  const total = durationParts(report.totalSeconds);
  const isNew =
    report.totalSeconds < 60 && !current && report.booksDone + report.articlesDone === 0;
  const starter = categories[0];

  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">{persianDate(new Date())}</p>
          <h1 className="text-display">سلام {firstName}</h1>
        </div>
      </header>

      {/* ── Report ─────────────────────────────────────────────── */}
      <Section id="report">
        <SectionHeading
          id="report"
          title="گزارش شما"
          description="خلاصه‌ای از فعالیت شما در روشن راه، از ابتدا تا امروز."
        />
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <StatTile
            icon={Clock3}
            label="زمان مطالعه"
            value={total.value}
            unit={total.unit}
            hint={`این هفته: ${formatDuration(report.weekSeconds)}`}
          />
          <StatTile
            icon={BookOpenText}
            label="کتاب‌های خوانده‌شده"
            value={toPersianDigits(report.booksDone)}
            unit="کتاب"
          />
          <StatTile
            icon={Newspaper}
            label="مقاله‌های خوانده‌شده"
            value={toPersianDigits(report.articlesDone)}
            unit="مقاله"
          />
          <StatTile
            icon={Bookmark}
            label="نشان‌شده‌ها"
            value={toPersianDigits(report.bookmarks)}
            unit="مورد"
          />
        </div>

        <Card className="grid gap-6 p-5 md:grid-cols-[1fr_14rem]">
          <div className="space-y-3">
            <div className="flex items-baseline justify-between">
              <h3 className="font-bold">هفت روز اخیر</h3>
              <span className="text-xs text-muted-foreground">دقیقه در روز</span>
            </div>
            <WeekChart week={report.week} />
          </div>
          <dl className="grid grid-cols-3 gap-3 border-t pt-5 md:grid-cols-1 md:border-s md:border-t-0 md:ps-6 md:pt-0">
            <div className="space-y-1">
              <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Flame className="size-3.5 text-highlight" /> روزهای پیاپی
              </dt>
              <dd className="figures text-xl font-black">{toPersianDigits(report.streak)}</dd>
            </div>
            <div className="space-y-1">
              <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <CalendarCheck2 className="size-3.5" /> روزهای فعال
              </dt>
              <dd className="figures text-xl font-black">{toPersianDigits(report.activeDays)}</dd>
            </div>
            <div className="space-y-1">
              <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <BookOpenText className="size-3.5" /> در حال مطالعه
              </dt>
              <dd className="figures text-xl font-black">{toPersianDigits(report.inProgress)}</dd>
            </div>
          </dl>
        </Card>
      </Section>

      {/* ── Continue / start ───────────────────────────────────── */}
      {current ? (
        <Card className="flex items-center gap-4 p-4">
          <ContentThumb kind={current.kind} title={current.title} author={current.author} />
          <div className="min-w-0 flex-1 space-y-2">
            <p className="text-xs font-bold text-highlight">
              ادامه مطالعه · {KIND_LABEL[current.kind]}
            </p>
            <h3 className="truncate font-black">{current.title}</h3>
            <div className="flex items-center gap-3">
              <Progress
                value={(current.sectionsDone / Math.max(1, current.sectionsTotal)) * 100}
                className="max-w-48"
                label="پیشرفت مطالعه"
              />
              <span className="figures text-xs text-muted-foreground">
                {toPersianDigits(current.sectionsDone)} از {toPersianDigits(current.sectionsTotal)}
              </span>
            </div>
          </div>
          <Link href={`/read/${current.slug}`} className={buttonVariants({ size: "md" })}>
            ادامه <ArrowLeft />
          </Link>
        </Card>
      ) : isNew && starter ? (
        <Card className="flex flex-wrap items-center justify-between gap-4 border-highlight/40 bg-highlight-soft p-5">
          <div className="space-y-1">
            <h3 className="font-black text-highlight-soft-foreground">از کجا شروع کنم؟</h3>
            <p className="text-sm text-highlight-soft-foreground/80">
              یک سبک مدیریتی یا دسته‌بندی را انتخاب کنید و مسیرش را گام‌به‌گام جلو بروید. پیشنهاد
              ما: «{starter.title}».
            </p>
          </div>
          <Link href={`/paths/${starter.slug}`} className={buttonVariants({ size: "md" })}>
            شروع مسیر <ArrowLeft />
          </Link>
        </Card>
      ) : null}

      {/* ── Styles ─────────────────────────────────────────────── */}
      <Section id="styles">
        <SectionHeading
          id="styles"
          title="سبک‌های مدیریتی"
          description="هر سبک، نگاهی متفاوت به رهبری آدم‌هاست. مسیر هر سبک را از مبانی تا کاربرد دنبال کنید."
        />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {styles.map((t) => (
            <TrackCard key={t.id} track={t} />
          ))}
        </div>
      </Section>

      {/* ── Categories ─────────────────────────────────────────── */}
      <Section id="categories">
        <SectionHeading
          id="categories"
          title="دسته‌بندی‌ها"
          description="حوزه‌های تخصصی مدیریت؛ هر دسته یک مسیر مرحله‌به‌مرحله از مقاله‌ها و خلاصه کتاب‌هاست."
        />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((t) => (
            <TrackCard key={t.id} track={t} />
          ))}
        </div>
      </Section>
    </div>
  );
}
