import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold [&_svg]:size-3.5",
  {
    variants: {
      variant: {
        neutral: "bg-surface-sunken text-muted-foreground",
        growth: "bg-growth-100 text-growth-800 dark:bg-growth-900/50 dark:text-growth-200",
        insight: "bg-insight-100 text-insight-800 dark:bg-insight-900/50 dark:text-insight-200",
        streak: "bg-streak-100 text-streak-800 dark:bg-streak-900/50 dark:text-streak-200",
        xp: "bg-xp-100 text-xp-800 dark:bg-xp-900/50 dark:text-xp-200",
        audio: "bg-audio-100 text-audio-800 dark:bg-audio-900/50 dark:text-audio-200",
        danger: "bg-danger-100 text-danger-800 dark:bg-danger-900/50 dark:text-danger-200",
      },
    },
    defaultVariants: { variant: "neutral" },
  },
);

export function Badge({
  className,
  variant,
  ...props
}: ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
