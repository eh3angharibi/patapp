import Link from "next/link";
import { cn } from "@/lib/utils";

/** Logo mark: a rising path in growth green on an insight tile. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "grid size-10 place-items-center rounded-xl bg-insight-600 shadow-[0_3px_0_var(--color-insight-800)]",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" className="size-6" fill="none" aria-hidden>
        <path
          d="M5 18c3 0 4-3 7-3s3-4 7-4"
          stroke="var(--color-growth-300)"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle cx="19" cy="7" r="2.4" fill="var(--color-xp-300)" />
      </svg>
    </span>
  );
}

export function Logo({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <Link
      href="/"
      className={cn("flex items-center gap-2.5", className)}
      aria-label="روشن راه مدیران"
    >
      <LogoMark />
      {!compact && (
        <span className="leading-tight">
          <span className="block text-lg font-black">روشن راه</span>
          <span className="block text-xs font-bold text-muted-foreground">مدیران</span>
        </span>
      )}
    </Link>
  );
}
