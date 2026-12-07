import { CalendarCheck2, Flame } from "lucide-react";
import { Card } from "@/components/ui/card";
import { toPersianDigits } from "@/lib/persian";
import { durationParts, formatDuration } from "@/lib/time";
import type { LearnerReport } from "@/server/services/learning";
import { WeekChart } from "./week-chart";

/**
 * The learner report in one card. Phone layout first: the headline figure,
 * three counts in a row, then the week; wider screens put the week beside it.
 */
export function ReportCard({ report }: { report: LearnerReport }) {
  const total = durationParts(report.totalSeconds);
  const counts = [
    { label: "کتاب خوانده‌شده", value: report.booksDone },
    { label: "مقاله خوانده‌شده", value: report.articlesDone },
    { label: "نشان‌شده", value: report.bookmarks },
  ];
  return (
    <Card className="overflow-hidden md:grid md:grid-cols-[1fr_1.1fr]">
      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">زمان مطالعه</p>
            <p className="flex items-baseline gap-1.5">
              <span className="figures text-3xl font-black tracking-tight">{total.value}</span>
              <span className="text-muted-foreground">{total.unit}</span>
            </p>
            <p className="text-xs text-muted-foreground">
              این هفته:{" "}
              {report.weekSeconds
                ? formatDuration(report.weekSeconds)
                : "هنوز مطالعه‌ای نداشته‌اید"}
            </p>
          </div>
          <div className="space-y-1.5 text-end text-xs text-muted-foreground">
            <p className="flex items-center justify-end gap-1.5">
              <span className="figures text-base font-black text-foreground">
                {toPersianDigits(report.streak)}
              </span>
              روز پیاپی
              <Flame className="size-4 text-highlight" aria-hidden />
            </p>
            <p className="flex items-center justify-end gap-1.5">
              <span className="figures text-base font-black text-foreground">
                {toPersianDigits(report.activeDays)}
              </span>
              روز فعال
              <CalendarCheck2 className="size-4" aria-hidden />
            </p>
          </div>
        </div>
        <dl className="grid grid-cols-3 divide-x rounded-lg bg-surface-sunken py-3 text-center divide-x-reverse">
          {counts.map((c) => (
            <div key={c.label} className="space-y-0.5 px-1">
              <dd className="figures text-xl font-black">{toPersianDigits(c.value)}</dd>
              <dt className="text-xs leading-5 text-muted-foreground">{c.label}</dt>
            </div>
          ))}
        </dl>
      </div>
      <div className="space-y-3 border-t p-4 sm:p-5 md:border-s md:border-t-0">
        <div className="flex items-baseline justify-between">
          <h3 className="text-sm font-bold">هفت روز اخیر</h3>
          <span className="text-xs text-muted-foreground">دقیقه در روز</span>
        </div>
        <WeekChart week={report.week} />
      </div>
    </Card>
  );
}
