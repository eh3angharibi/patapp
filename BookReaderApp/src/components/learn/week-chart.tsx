import { toPersianDigits } from "@/lib/persian";
import { formatDuration, persianWeekdayShort } from "@/lib/time";
import { cn } from "@/lib/utils";

/** Minutes per day for the last 7 days; today is the last bar. */
export function WeekChart({ week }: { week: { day: string; seconds: number }[] }) {
  const max = Math.max(...week.map((d) => d.seconds), 15 * 60);
  return (
    <figure className="space-y-2">
      <div className="flex h-24 items-end gap-1.5 sm:gap-2" aria-hidden>
        {week.map((d, i) => {
          const today = i === week.length - 1;
          const h = d.seconds > 0 ? Math.max(6, (d.seconds / max) * 100) : 0;
          return (
            <div key={d.day} className="flex h-full flex-1 flex-col justify-end gap-1.5">
              <span className="text-center figures text-xs text-muted-foreground">
                {d.seconds >= 60 ? toPersianDigits(Math.round(d.seconds / 60)) : ""}
              </span>
              <span
                className={cn(
                  "block w-full rounded-sm",
                  today ? "bg-primary" : "bg-navy-200 dark:bg-navy-700",
                  h === 0 && "h-1 bg-surface-sunken dark:bg-surface-sunken",
                )}
                style={h ? { height: `${h}%` } : undefined}
              />
            </div>
          );
        })}
      </div>
      <div className="flex gap-1.5 text-center text-xs text-muted-foreground sm:gap-2" aria-hidden>
        {week.map((d, i) => (
          <span
            key={d.day}
            className={cn("flex-1", i === week.length - 1 && "font-bold text-foreground")}
          >
            {persianWeekdayShort(d.day)}
          </span>
        ))}
      </div>
      <figcaption className="sr-only">
        زمان مطالعه هفت روز اخیر:{" "}
        {week
          .map(
            (d) =>
              `${persianWeekdayShort(d.day)}: ${d.seconds ? formatDuration(d.seconds) : "بدون مطالعه"}`,
          )
          .join("، ")}
      </figcaption>
    </figure>
  );
}
