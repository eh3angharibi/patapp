import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-bold [&_svg]:size-3.5",
  {
    variants: {
      variant: {
        neutral: "bg-surface-sunken text-muted-foreground",
        primary: "bg-primary-soft text-primary-soft-foreground",
        highlight: "bg-highlight-soft text-highlight-soft-foreground",
        success: "bg-success-soft text-success-soft-foreground",
        danger: "bg-danger-soft text-danger-soft-foreground",
        outline: "border border-border-strong text-muted-foreground",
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
