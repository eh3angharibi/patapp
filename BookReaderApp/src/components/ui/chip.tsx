"use client";

import { Check, Plus } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Selectable pill (topics, filters). Selected = insight, with a check. */
export function Chip({
  selected,
  className,
  children,
  ...props
}: ComponentProps<"button"> & { selected: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "inline-flex h-11 items-center gap-1.5 rounded-full border-2 px-4 text-sm font-bold transition-all duration-150 active:scale-95 [&_svg]:size-4",
        selected
          ? "border-insight-600 bg-insight-600 text-white shadow-[0_3px_0_var(--color-insight-800)]"
          : "border-border bg-surface text-foreground hover:border-border-strong",
        className,
      )}
      {...props}
    >
      {selected ? <Check className="animate-pop" /> : <Plus className="text-muted-foreground" />}
      {children}
    </button>
  );
}
