import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { toPersianDigits } from "@/lib/persian";

export type AnswerState = "idle" | "selected" | "correct" | "wrong";

/** Quiz answer card. Selected = insight; after checking: correct = growth, wrong = danger. */
export function AnswerOption({
  index,
  state,
  className,
  children,
  ...props
}: ComponentProps<"button"> & { index: number; state: AnswerState }) {
  return (
    <button
      type="button"
      aria-pressed={state !== "idle"}
      className={cn(
        "flex w-full tactile items-center gap-3 rounded-2xl border-2 p-4 text-start font-bold",
        state === "idle" && "border-border bg-surface [--edge:var(--color-border)]",
        state === "selected" &&
          "border-insight-400 bg-insight-50 text-insight-900 [--edge:var(--color-insight-400)] dark:bg-insight-900/40 dark:text-insight-100",
        state === "correct" &&
          "border-growth-500 bg-growth-50 text-growth-900 [--edge:var(--color-growth-500)] dark:bg-growth-900/40 dark:text-growth-100",
        state === "wrong" &&
          "border-danger-400 bg-danger-50 text-danger-900 [--edge:var(--color-danger-400)] dark:bg-danger-900/40 dark:text-danger-100",
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-lg border-2 text-sm",
          state === "idle" ? "border-border text-muted-foreground" : "border-current",
        )}
      >
        {toPersianDigits(index)}
      </span>
      <span className="flex-1">{children}</span>
    </button>
  );
}
