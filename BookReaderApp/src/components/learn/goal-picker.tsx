"use client";

import { cn } from "@/lib/utils";
import { toPersianDigits } from "@/lib/persian";

const GOALS = [
  { minutes: 5, label: "آرام" },
  { minutes: 10, label: "معمولی" },
  { minutes: 15, label: "جدی" },
  { minutes: 20, label: "حرفه‌ای" },
];

/** Daily goal selector (onboarding / settings). */
export function GoalPicker({ value, onChange }: { value: number; onChange: (m: number) => void }) {
  return (
    <div role="radiogroup" aria-label="هدف روزانه" className="space-y-2.5">
      {GOALS.map((g) => {
        const active = g.minutes === value;
        return (
          <button
            key={g.minutes}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(g.minutes)}
            className={cn(
              "flex w-full tactile items-center justify-between rounded-2xl border-2 px-5 py-4 font-bold",
              active
                ? "border-insight-400 bg-insight-50 text-insight-900 [--edge:var(--color-insight-400)] dark:bg-insight-900/40 dark:text-insight-100"
                : "border-border bg-surface [--edge:var(--color-border)]",
            )}
          >
            <span>{toPersianDigits(g.minutes)} دقیقه در روز</span>
            <span className={active ? "" : "text-muted-foreground"}>{g.label}</span>
          </button>
        );
      })}
    </div>
  );
}
