import { Bookmark, Library, Route as RouteIcon, UserRound, type LucideIcon } from "lucide-react";
import type { Route } from "next";

export const NAV_ITEMS: { href: Route; label: string; icon: LucideIcon }[] = [
  { href: "/", label: "مسیر یادگیری", icon: RouteIcon },
  { href: "/library", label: "کتابخانه", icon: Library },
  { href: "/saved", label: "نشان‌شده‌ها", icon: Bookmark },
  { href: "/profile", label: "پروفایل", icon: UserRound },
];
