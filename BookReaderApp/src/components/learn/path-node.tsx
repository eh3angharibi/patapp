import { BookOpen, Check, Gift, Headphones, Lock, RotateCcw, Star, Target } from "lucide-react";
import { TONES, type Tone } from "@/lib/tones";
import { cn } from "@/lib/utils";

export type NodeKind = "read" | "listen" | "quiz" | "review" | "reward";
export type NodeState = "done" | "current" | "locked";

const ICONS = {
  read: BookOpen,
  listen: Headphones,
  quiz: Target,
  review: RotateCcw,
  reward: Gift,
} as const;

const KIND_LABEL: Record<NodeKind, string> = {
  read: "مطالعه",
  listen: "شنیدن",
  quiz: "آزمونک",
  review: "مرور",
  reward: "جایزه",
};

/**
 * One stop on the learning path.
 * done    → unit tone + check     current → unit tone, pulsing, «شروع» bubble
 * locked  → neutral + lock, not clickable
 */
export function PathNode({
  kind,
  state,
  tone,
  title,
  offset = 0,
}: {
  kind: NodeKind;
  state: NodeState;
  tone: Tone;
  title: string;
  /** horizontal offset in px for the zig-zag */
  offset?: number;
}) {
  const Icon =
    state === "done"
      ? Check
      : state === "current"
        ? kind === "read"
          ? Star
          : ICONS[kind]
        : ICONS[kind];
  const t = TONES[tone];
  const locked = state === "locked";

  return (
    <div
      className="relative flex flex-col items-center"
      style={{ transform: `translateX(${offset}px)` }}
    >
      {state === "current" && (
        <span className="absolute -top-11 z-10 animate-float rounded-xl border-2 border-border bg-surface px-3 py-1.5 text-sm font-black whitespace-nowrap shadow-card">
          <span className={t.text}>شروع</span>
          <span className="absolute -bottom-[7px] left-1/2 size-3 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-border bg-surface" />
        </span>
      )}
      <button
        type="button"
        disabled={locked}
        aria-label={`${KIND_LABEL[kind]}: ${title}${locked ? " (قفل)" : state === "done" ? " (انجام شد)" : ""}`}
        className={cn(
          "grid size-[4.5rem] tactile place-items-center rounded-full [&_svg]:size-8",
          locked
            ? "bg-sand-200 text-sand-400 [--edge:var(--color-sand-300)] dark:bg-ink-800 dark:text-ink-500 dark:[--edge:var(--color-ink-900)]"
            : t.solid,
          state === "current" && cn("animate-pulse-ring", t.ring),
          kind === "reward" && !locked && "rounded-2xl",
        )}
      >
        {locked ? <Lock /> : <Icon strokeWidth={2.75} />}
      </button>
    </div>
  );
}
