"use client";

import { useState } from "react";
import { AnswerOption, type AnswerState } from "@/components/learn/answer-option";
import { FeedbackBar } from "@/components/learn/feedback-bar";
import { GoalPicker } from "@/components/learn/goal-picker";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { SegmentedProgress } from "@/components/ui/progress";
import { sampleTopics } from "@/lib/sample-path";

export function TopicsDemo() {
  const [picked, setPicked] = useState<string[]>(["رهبری", "مدیریت زمان"]);
  return (
    <div className="space-y-6">
      <SegmentedProgress steps={4} current={1} />
      <div className="space-y-1 text-center">
        <h3 className="text-xl font-black">به چه موضوع‌هایی علاقه داری؟</h3>
        <p className="text-sm text-muted-foreground">
          مسیر یادگیری‌ات را بر اساس همین‌ها می‌چینیم.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {sampleTopics.map((t) => (
          <Chip
            key={t}
            selected={picked.includes(t)}
            onClick={() => setPicked((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]))}
          >
            {t}
          </Chip>
        ))}
      </div>
      <Button size="lg" className="w-full" disabled={picked.length === 0}>
        ادامه
      </Button>
    </div>
  );
}

export function GoalDemo() {
  const [goal, setGoal] = useState(15);
  return (
    <div className="space-y-6">
      <SegmentedProgress steps={4} current={2} />
      <div className="space-y-1 text-center">
        <h3 className="text-xl font-black">روزی چند دقیقه وقت داری؟</h3>
        <p className="text-sm text-muted-foreground">بعداً هم می‌توانی تغییرش بدهی.</p>
      </div>
      <GoalPicker value={goal} onChange={setGoal} />
      <Button size="lg" className="w-full">
        ادامه
      </Button>
    </div>
  );
}

const OPTIONS = [
  "پاداش دادن به نتیجه نهایی",
  "ساختن سیستمی که رفتار درست را آسان کند",
  "تعیین هدف‌های بزرگ‌تر",
];
const CORRECT = 1;

export function QuizDemo() {
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const stateOf = (i: number): AnswerState =>
    !checked
      ? picked === i
        ? "selected"
        : "idle"
      : i === CORRECT
        ? "correct"
        : i === picked
          ? "wrong"
          : "idle";

  return (
    <div className="space-y-5">
      <SegmentedProgress steps={6} current={3} />
      <h3 className="text-lg font-black">
        به گفته «عادت‌های اتمی»، کدام راه برای تغییر پایدار بهتر است؟
      </h3>
      <div className="space-y-3">
        {OPTIONS.map((o, i) => (
          <AnswerOption
            key={o}
            index={i + 1}
            state={stateOf(i)}
            disabled={checked}
            onClick={() => setPicked(i)}
          >
            {o}
          </AnswerOption>
        ))}
      </div>
      {checked ? (
        <FeedbackBar
          correct={picked === CORRECT}
          message={picked === CORRECT ? "آفرین! درست بود." : "نه کاملاً."}
          detail={
            picked === CORRECT ? "+۱۰ امتیاز" : "پاسخ درست: ساختن سیستمی که رفتار درست را آسان کند."
          }
          onContinue={() => {
            setChecked(false);
            setPicked(null);
          }}
        />
      ) : (
        <Button
          size="lg"
          className="w-full"
          disabled={picked === null}
          onClick={() => setChecked(true)}
        >
          بررسی پاسخ
        </Button>
      )}
    </div>
  );
}
