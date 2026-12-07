import { cn } from "@/lib/utils";

/** Slim progress bar. `value` 0..100. Fills from the start side (right in RTL). */
export function Progress({
  value,
  className,
  barClassName = "bg-primary",
  label,
}: {
  value: number;
  className?: string;
  barClassName?: string;
  label?: string;
}) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v)}
      aria-label={label}
      className={cn("h-1.5 w-full overflow-hidden rounded-full bg-surface-sunken", className)}
    >
      <div
        className={cn("h-full rounded-full transition-[width] duration-700", barClassName)}
        style={{ width: `${v}%` }}
      />
    </div>
  );
}
