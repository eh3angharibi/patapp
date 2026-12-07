import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Input({ className, type = "text", ...props }: ComponentProps<"input">) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-12 w-full rounded-xl border-2 border-border bg-surface-sunken px-4 text-base transition-colors placeholder:text-muted-foreground/70 focus-visible:border-insight-400 focus-visible:bg-surface focus-visible:ring-0 focus-visible:ring-offset-0 disabled:opacity-50 aria-invalid:border-danger-400 aria-invalid:bg-danger-50 dark:aria-invalid:bg-danger-950/40",
        className,
      )}
      {...props}
    />
  );
}
