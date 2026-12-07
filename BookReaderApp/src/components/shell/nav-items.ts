import { Bookmark, LayoutGrid, Library, UserRound, type LucideIcon } from "lucide-react";
import type { Route } from "next";

export const NAV_ITEMS: { href: Route; label: string; icon: LucideIcon; match?: string[] }[] = [
  { href: "/", label: "خانه", icon: LayoutGrid, match: ["/paths"] },
  { href: "/library", label: "کتابخانه", icon: Library, match: ["/read"] },
  { href: "/saved", label: "نشان‌شده‌ها", icon: Bookmark },
  { href: "/profile", label: "پروفایل", icon: UserRound },
];
