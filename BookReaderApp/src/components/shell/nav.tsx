"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "./nav-items";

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
              "relative flex h-10 items-center gap-3 rounded-lg px-3 text-[0.95rem] transition-colors [&_svg]:size-5",
              active
                ? "bg-surface-sunken font-bold text-foreground before:absolute before:inset-y-2 before:start-0 before:w-[3px] before:rounded-full before:bg-highlight"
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

/** Mobile: tab bar fixed to the bottom. */
export function BottomNav() {
  const isActive = useIsActive();
  return (
    <nav
      aria-label="ناوبری اصلی"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-4">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-15 flex-col items-center justify-center gap-1 text-[0.7rem] transition-colors [&_svg]:size-5",
                  active ? "font-bold text-primary" : "text-muted-foreground",
                )}
              >
                <Icon strokeWidth={active ? 2.2 : 1.8} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
