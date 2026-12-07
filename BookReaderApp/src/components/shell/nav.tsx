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
              "relative flex h-11 items-center gap-3 rounded-lg px-3 text-[0.95rem] transition-colors [&_svg]:size-5",
              active
                ? "bg-surface-sunken font-bold text-foreground before:absolute before:inset-y-2.5 before:start-0 before:w-[3px] before:rounded-full before:bg-highlight"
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

/** Mobile: tab bar fixed to the bottom, above the home indicator. */
export function BottomNav() {
  const pathname = usePathname();
  const isActive = useIsActive();
  if (FOCUS_PREFIXES.some((p) => pathname.startsWith(p))) return null;
  return (
    <nav
      aria-label="ناوبری اصلی"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-4">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 text-xs transition-colors active:bg-surface-sunken [&_svg]:size-6",
                  active ? "font-bold text-primary" : "text-muted-foreground",
                )}
              >
                <Icon strokeWidth={active ? 2.2 : 1.7} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
