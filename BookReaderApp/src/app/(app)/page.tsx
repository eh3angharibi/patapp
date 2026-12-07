import { ArrowLeft, ChevronLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { ContentThumb } from "@/components/learn/content-row";
import { ReportCard } from "@/components/learn/report-card";
import { TrackCard, TrackRow } from "@/components/learn/track-card";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { KIND_LABEL } from "@/lib/labels";
import { toPersianDigits } from "@/lib/persian";
import { persianDate } from "@/lib/time";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { getContinueReading, getLearnerReport, listTracks } from "@/server/services/learning";

function Section({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="space-y-3">
      <div className="space-y-0.5">
        <h2 id={id} className="text-lg font-black">
          {title}
        </h2>
        <p className="text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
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
  const isNew =
    report.totalSeconds < 60 && !current && report.booksDone + report.articlesDone === 0;
  const starter = categories[0];

  return (
    <div className="space-y-8">
      <header className="space-y-0.5">
        <p className="text-sm text-muted-foreground">{persianDate(new Date())}</p>
        <h1 className="text-display">سلام {firstName}</h1>
      </header>

      <Section
        id="report"
        title="گزارش شما"
        description="فعالیت شما در روشن راه، از ابتدا تا امروز."
      >
        <ReportCard report={report} />
      </Section>

      {current ? (
        <Link
          href={`/read/${current.slug}`}
          className="flex items-center gap-3 rounded-xl border bg-surface p-3 shadow-card transition-colors hover:border-border-strong active:bg-surface-sunken"
        >
          <ContentThumb
            kind={current.kind}
            title={current.title}
            author={current.author}
            coverId={current.coverMediaId}
            className="w-12"
          />
          <div className="min-w-0 flex-1 space-y-1.5">
            <p className="text-xs font-bold text-highlight">
              ادامه مطالعه · {KIND_LABEL[current.kind]}
            </p>
            <h3 className="truncate font-black">{current.title}</h3>
            <div className="flex items-center gap-2">
              <Progress
                value={(current.sectionsDone / Math.max(1, current.sectionsTotal)) * 100}
                label="پیشرفت مطالعه"
              />
              <span className="shrink-0 figures text-xs text-muted-foreground">
                {toPersianDigits(current.sectionsDone)} از {toPersianDigits(current.sectionsTotal)}
              </span>
            </div>
          </div>
          <ChevronLeft className="size-5 shrink-0 text-muted-foreground" aria-hidden />
        </Link>
      ) : isNew && starter ? (
        <Card className="space-y-3 border-highlight/40 bg-highlight-soft p-4 sm:flex sm:items-center sm:justify-between sm:gap-4 sm:space-y-0">
          <div className="space-y-1">
            <h3 className="font-black text-highlight-soft-foreground">از کجا شروع کنم؟</h3>
            <p className="text-sm leading-6 text-highlight-soft-foreground/80">
              یک سبک مدیریتی یا دسته‌بندی را انتخاب کنید و مسیرش را گام‌به‌گام جلو بروید. پیشنهاد
              ما: «{starter.title}».
            </p>
          </div>
          <Link
            href={`/paths/${starter.slug}`}
            className={buttonVariants({ className: "w-full sm:w-auto" })}
          >
            شروع مسیر <ArrowLeft />
          </Link>
        </Card>
      ) : null}

      <Section
        id="styles"
        title="سبک‌های مدیریتی"
        description="هر سبک نگاهی متفاوت به رهبری آدم‌هاست؛ مسیرش را از مبانی تا کاربرد دنبال کنید."
      >
        {/* Phones: a swipeable row that bleeds to the screen edge. Wider: a grid. */}
        <ul className="-mx-4 flex snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 xl:grid-cols-3 [&::-webkit-scrollbar]:hidden">
          {styles.map((t) => (
            <li key={t.id} className="w-[72%] max-w-72 shrink-0 snap-start sm:w-auto sm:max-w-none">
              <TrackCard track={t} className="h-full" />
            </li>
          ))}
        </ul>
      </Section>

      <Section
        id="categories"
        title="دسته‌بندی‌ها"
        description="حوزه‌های تخصصی مدیریت؛ هر دسته یک مسیر مرحله‌به‌مرحله از مقاله‌ها و خلاصه کتاب‌هاست."
      >
        <ul className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {categories.map((t) => (
            <li key={t.id}>
              <TrackRow track={t} />
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
