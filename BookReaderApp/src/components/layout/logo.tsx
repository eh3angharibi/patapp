import Link from "next/link";
import { cn } from "@/lib/utils";

export const BRAND = {
  name: "پات",
  slogan: "هر روز، یک حرکت بهتر",
  /** Full line used in metadata and the brand panel. */
  tagline: "پات؛ هر روز، یک حرکت بهتر",
} as const;

/**
 * Logo mark: a chess pawn on a navy tile — one small, deliberate move at a
 * time. The head is brass: the single accent the brand allows itself.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn("grid size-9 shrink-0 place-items-center rounded-lg bg-navy-800", className)}
    >
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
        <circle cx="12" cy="6" r="3" fill="var(--color-brass-300)" />
        <path d="M9.4 10.2h5.2l-.9 4.6 2.6 3.2H7.7l2.6-3.2z" fill="var(--color-navy-100)" />
        <rect x="6" y="18.6" width="12" height="2.4" rx="1" fill="var(--color-navy-100)" />
      </svg>
    </span>
  );
}

export function Logo({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <Link
      href="/"
      className={cn("flex items-center gap-2.5", className)}
      aria-label={`${BRAND.name} — صفحه اصلی`}
    >
      <LogoMark />
      {!compact && (
        <span className="leading-tight">
          <span className="block text-lg font-black">{BRAND.name}</span>
          <span className="block text-xs text-muted-foreground">{BRAND.slogan}</span>
        </span>
      )}
    </Link>
  );
}
