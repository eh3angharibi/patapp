import { Bookmark, House, LibraryBig, UserRound, type LucideIcon } from "lucide-react";
import type { Route } from "next";

export const NAV_ITEMS: { href: Route; label: string; icon: LucideIcon; match?: string[] }[] = [
  { href: "/", label: "خانه", icon: House, match: ["/paths"] },
  { href: "/library", label: "کتابخانه", icon: LibraryBig, match: ["/read"] },
  { href: "/saved", label: "نشان‌شده‌ها", icon: Bookmark },
  { href: "/profile", label: "پروفایل", icon: UserRound },
];
