import { Flame, Zap } from "lucide-react";
import { toPersianDigits } from "@/lib/persian";
import { cn } from "@/lib/utils";

/** Streak and XP counters for the top bar. Grey streak = not yet practised today. */
export function StreakPill({ days, activeToday }: { days: number; activeToday: boolean }) {
  return (
    <span
      title={`${toPersianDigits(days)} روز پیاپی`}
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-sm font-black",
        activeToday ? "text-streak-600 dark:text-streak-400" : "text-muted-foreground",
      )}
    >
      <Flame className={cn("size-5", activeToday && "fill-streak-400")} />
      {toPersianDigits(days)}
      <span className="sr-only">روز پیاپی</span>
    </span>
  );
}

export function XpPill({ xp }: { xp: number }) {
  return (
    <span
      title="امتیاز"
      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-sm font-black text-xp-600 dark:text-xp-400"
    >
      <Zap className="size-5 fill-xp-400" />
      {toPersianDigits(xp)}
      <span className="sr-only">امتیاز</span>
    </span>
  );
}
