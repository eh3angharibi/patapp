import { DailyGoalCard, StatsCard, WeeklyCard } from "@/components/learn/goal-widgets";
import { LearningPath } from "@/components/learn/learning-path";
import { Badge } from "@/components/ui/badge";
import { sampleStats, sampleUnits } from "@/lib/sample-path";
import { requireUser } from "@/server/auth/session";

export default async function PathPage() {
  const { user } = await requireUser();
  const firstName = user.name.split(" ")[0];

  return (
    <div className="flex gap-10">
      <div className="mx-auto w-full max-w-lg min-w-0 space-y-8">
        <div className="space-y-2">
          <Badge variant="xp">پیش‌نمایش طراحی — داده‌ها نمونه‌اند</Badge>
          <h1 className="text-2xl font-black">سلام {firstName}، آماده‌ای؟</h1>
          <p className="text-muted-foreground">
            امروز فقط {sampleStats.dailyGoalMinutes - sampleStats.minutesToday} دقیقه تا هدف روزانه
            فاصله داری.
          </p>
        </div>
        <div className="lg:hidden">
          <DailyGoalCard minutes={sampleStats.minutesToday} goal={sampleStats.dailyGoalMinutes} />
        </div>
        <LearningPath units={sampleUnits} />
      </div>

      <aside className="sticky top-10 hidden w-80 shrink-0 space-y-4 self-start xl:block">
        <StatsCard streak={sampleStats.streakDays} xp={sampleStats.xp} />
        <DailyGoalCard minutes={sampleStats.minutesToday} goal={sampleStats.dailyGoalMinutes} />
        <WeeklyCard />
      </aside>
    </div>
  );
}
