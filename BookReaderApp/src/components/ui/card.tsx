import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const cardVariants = cva("rounded-xl text-foreground", {
  variants: {
    variant: {
      raised: "border border-border bg-surface shadow-card",
      outline: "border border-border bg-surface",
      sunken: "bg-surface-sunken",
    },
  },
  defaultVariants: { variant: "raised" },
});

export function Card({
  className,
  variant,
  ...props
}: ComponentProps<"div"> & VariantProps<typeof cardVariants>) {
  return <div className={cn(cardVariants({ variant }), className)} {...props} />;
}
