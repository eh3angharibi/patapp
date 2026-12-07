import Link from "next/link";
import { cn } from "@/lib/utils";

/** Logo mark: a rising path toward a brass point, on a navy tile. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span className={cn("grid size-9 place-items-center rounded-lg bg-navy-800", className)}>
      <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden>
        <path
          d="M5 18c3 0 4-3 7-3s3-4 7-4"
          stroke="var(--color-navy-100)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="19" cy="7" r="2.2" fill="var(--color-brass-300)" />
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
          <span className="block font-black">روشن راه</span>
          <span className="block text-xs text-muted-foreground">مدیران</span>
        </span>
      )}
    </Link>
  );
}
