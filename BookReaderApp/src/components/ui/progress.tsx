import { cn } from "@/lib/utils";

/** Thick, friendly progress bar. `value` 0..100. Fills from the start side (right in RTL). */
export function Progress({
  value,
  className,
  barClassName = "bg-growth-500",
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
      className={cn("h-3 w-full overflow-hidden rounded-full bg-surface-sunken", className)}
    >
      <div
        className={cn("relative h-full rounded-full transition-[width] duration-700", barClassName)}
        style={{ width: `${v}%` }}
      >
        {/* highlight stripe */}
        {v > 4 && (
          <span className="absolute inset-x-2 top-[3px] h-[3px] rounded-full bg-white/35" />
        )}
      </div>
    </div>
  );
}

/** Step indicator for multi-step flows (onboarding, lessons). */
export function SegmentedProgress({
  steps,
  current,
  className,
}: {
  steps: number;
  /** zero-based index of the active step */
  current: number;
  className?: string;
}) {
  return (
    <div
      className={cn("flex gap-1.5", className)}
      role="progressbar"
      aria-valuemin={1}
      aria-valuemax={steps}
      aria-valuenow={current + 1}
    >
      {Array.from({ length: steps }, (_, i) => (
        <span
          key={i}
          className={cn(
            "h-2 flex-1 rounded-full transition-colors duration-300",
            i <= current ? "bg-growth-500" : "bg-surface-sunken",
          )}
        />
      ))}
    </div>
  );
}
