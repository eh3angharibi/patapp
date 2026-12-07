import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "flex min-h-24 w-full rounded-lg border border-border-strong bg-surface px-3.5 py-2.5 text-base leading-7 transition-colors placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:ring-offset-0 disabled:opacity-50 aria-invalid:border-danger aria-invalid:bg-danger-soft",
        className,
      )}
      {...props}
    />
  );
}
