import { Flame, Target, Zap } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ProgressRing } from "@/components/ui/progress-ring";
import { toPersianDigits } from "@/lib/persian";

export function DailyGoalCard({ minutes, goal }: { minutes: number; goal: number }) {
  const pct = (minutes / goal) * 100;
  const done = minutes >= goal;
  return (
    <Card className="flex items-center gap-4 p-4">
      <ProgressRing value={pct} size={64} stroke={7} label="هدف روزانه">
        <Target className="size-6 text-growth-600 dark:text-growth-400" />
      </ProgressRing>
      <div className="min-w-0 flex-1 space-y-1">
        <p className="font-black">هدف امروز</p>
        <p className="text-sm text-muted-foreground">
          {done
            ? "عالی! هدف امروز کامل شد."
            : `${toPersianDigits(minutes)} از ${toPersianDigits(goal)} دقیقه`}
        </p>
      </div>
    </Card>
  );
}

export function StatsCard({ streak, xp }: { streak: number; xp: number }) {
  return (
    <Card className="grid grid-cols-2 divide-x-2 divide-border divide-x-reverse">
      <div className="flex items-center gap-3 p-4">
        <Flame className="size-8 fill-streak-400 text-streak-600" />
        <div>
          <p className="text-xl font-black">{toPersianDigits(streak)}</p>
          <p className="text-xs font-bold text-muted-foreground">روز پیاپی</p>
        </div>
      </div>
      <div className="flex items-center gap-3 p-4">
        <Zap className="size-8 fill-xp-400 text-xp-600" />
        <div>
          <p className="text-xl font-black">{toPersianDigits(xp)}</p>
          <p className="text-xs font-bold text-muted-foreground">امتیاز</p>
        </div>
      </div>
    </Card>
  );
}

export function WeeklyCard() {
  const days = ["ش", "ی", "د", "س", "چ", "پ", "ج"];
  const done = [true, true, true, true, false, false, false];
  return (
    <Card className="space-y-4 p-4">
      <p className="font-black">این هفته</p>
      <div className="flex justify-between">
        {days.map((d, i) => (
          <div key={d} className="flex flex-col items-center gap-1.5">
            <span
              className={
                done[i]
                  ? "grid size-8 place-items-center rounded-full bg-streak-500 text-white"
                  : i === 4
                    ? "grid size-8 place-items-center rounded-full border-2 border-dashed border-streak-400"
                    : "grid size-8 place-items-center rounded-full bg-surface-sunken"
              }
            >
              {done[i] && <Flame className="size-4 fill-white" />}
            </span>
            <span className="text-xs font-bold text-muted-foreground">{d}</span>
          </div>
        ))}
      </div>
      <Progress value={57} barClassName="bg-streak-500" label="پیشرفت هفته" />
    </Card>
  );
}
