"use client";

import {
  BookText,
  Images,
  LayoutDashboard,
  Route as RouteIcon,
  Users,
  UserStar,
  type LucideIcon,
} from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

/** `sideOnly`: left out of the phone tab bar (five tabs at most); reached from its section. */
const ITEMS: { href: Route; label: string; icon: LucideIcon; sideOnly?: boolean }[] = [
  { href: "/admin", label: "داشبورد", icon: LayoutDashboard },
  { href: "/admin/contents", label: "محتوا", icon: BookText },
  { href: "/admin/tracks", label: "مسیرها", icon: RouteIcon },
  { href: "/admin/role-models", label: "الگوهای مدیریتی", icon: UserStar, sideOnly: true },
  { href: "/admin/media", label: "رسانه", icon: Images },
  { href: "/admin/users", label: "کاربران", icon: Users },
];

function useIsActive() {
  const pathname = usePathname();
  return (href: string) => (href === "/admin" ? pathname === href : pathname.startsWith(href));
}

export function AdminSideNav() {
  const isActive = useIsActive();
  return (
    <nav aria-label="ناوبری پنل" className="flex flex-col gap-1">
      {ITEMS.map(({ href, label, icon: Icon }) => {
        const active = isActive(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex h-11 items-center gap-3 rounded-lg px-3 transition-colors [&_svg]:size-5",
              active
                ? "bg-surface-sunken font-bold before:absolute before:inset-y-2.5 before:start-0 before:w-[3px] before:rounded-full before:bg-highlight"
                : "text-muted-foreground hover:bg-surface-sunken hover:text-foreground",
            )}
          >
            <Icon strokeWidth={active ? 2.2 : 1.8} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminBottomNav() {
  const isActive = useIsActive();
  return (
    <nav
      aria-label="ناوبری پنل"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {ITEMS.filter((item) => !item.sideOnly).map(({ href, label, icon: Icon }) => {
          const active = isActive(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 text-xs active:bg-surface-sunken [&_svg]:size-6",
                  active ? "font-bold text-primary" : "text-muted-foreground",
                )}
              >
                <Icon strokeWidth={active ? 2.2 : 1.7} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
