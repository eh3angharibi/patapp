"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "./nav-items";

/** Focused screens (the reader) hide the tab bar and bring their own bottom bar. */
export const FOCUS_PREFIXES = ["/read/"];

function useIsActive() {
  const pathname = usePathname();
  return (item: (typeof NAV_ITEMS)[number]) =>
    (item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)) ||
    (item.match ?? []).some((p) => pathname.startsWith(p));
}

/** Desktop: vertical nav in the side rail. */
export function SideNav() {
  const isActive = useIsActive();
  return (
    <nav aria-label="ناوبری اصلی" className="flex flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        const active = isActive(item);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex h-11 items-center gap-3 rounded-xl px-3 text-[0.95rem] transition-colors [&_svg]:size-5",
              active
                ? "bg-primary-soft font-bold text-primary-soft-foreground"
                : "text-muted-foreground hover:bg-surface-sunken hover:text-foreground",
            )}
          >
            <Icon strokeWidth={active ? 2.2 : 1.8} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * Mobile: a floating tab bar above the home indicator. The active tab gets a
 * pill behind its icon, as in native apps.
 */
export function BottomNav() {
  const pathname = usePathname();
  const isActive = useIsActive();
  if (FOCUS_PREFIXES.some((p) => pathname.startsWith(p))) return null;
  return (
    <nav
      aria-label="ناوبری اصلی"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
    >
      <ul className="pointer-events-auto mx-auto grid max-w-md grid-cols-4 rounded-[1.75rem] border border-border/70 bg-surface/85 p-1.5 shadow-float backdrop-blur-xl backdrop-saturate-150">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-14 flex-col items-center justify-center gap-1 rounded-2xl text-[0.7rem] transition-colors",
                  active ? "font-bold text-primary" : "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "grid h-7 w-14 place-items-center rounded-full transition-colors [&_svg]:size-[1.3rem]",
                    active && "bg-primary-soft",
                  )}
                >
                  <Icon strokeWidth={active ? 2.3 : 1.8} />
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
