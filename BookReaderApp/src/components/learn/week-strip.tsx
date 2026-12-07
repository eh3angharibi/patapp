import { Check } from "lucide-react";
import { toPersianDigits } from "@/lib/persian";
import { formatDuration, persianWeekdayShort } from "@/lib/time";
import { cn } from "@/lib/utils";
import { ACTIVE_DAY_SECONDS } from "@/server/services/learning";

/**
 * The last seven days as a row of day dots: filled for an active day, ringed
 * for today. A glanceable habit tracker for the home screen; the detailed
 * report lives on the profile screen.
 */
export function WeekStrip({
  week,
  weekSeconds,
}: {
  week: { day: string; seconds: number }[];
  weekSeconds: number;
}) {
  return (
    <section
      aria-labelledby="week-title"
      className="space-y-3 rounded-2xl bg-surface p-4 shadow-soft"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="week-title" className="font-black">
          این هفته
        </h2>
        <p className="text-xs text-muted-foreground">
          {weekSeconds ? `${formatDuration(weekSeconds)} مطالعه` : "هنوز مطالعه‌ای نداشته‌اید"}
        </p>
      </div>
      <ol className="flex justify-between gap-1">
        {week.map((d, i) => {
          const today = i === week.length - 1;
          const active = d.seconds >= ACTIVE_DAY_SECONDS;
          const minutes = Math.round(d.seconds / 60);
          return (
            <li key={d.day} className="flex flex-1 flex-col items-center gap-1.5">
              <span
                className={cn(
                  "grid size-9 place-items-center rounded-full text-xs font-bold",
                  active
                    ? "bg-highlight text-white dark:text-background"
                    : "bg-surface-sunken text-muted-foreground",
                  today && "ring-2 ring-primary ring-offset-2 ring-offset-surface",
                )}
                title={d.seconds ? formatDuration(d.seconds) : undefined}
              >
                {active ? (
                  minutes >= 1 && minutes < 100 ? (
                    <span className="figures">{toPersianDigits(minutes)}</span>
                  ) : (
                    <Check className="size-4" />
                  )
                ) : null}
              </span>
              <span
                className={cn(
                  "text-[0.7rem] text-muted-foreground",
                  today && "font-bold text-foreground",
                )}
              >
                {persianWeekdayShort(d.day)}
              </span>
              <span className="sr-only">
                {d.seconds ? formatDuration(d.seconds) : "بدون مطالعه"}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
