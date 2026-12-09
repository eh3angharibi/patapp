import { House, LibraryBig, UserRound, UsersRound, type LucideIcon } from "lucide-react";
import type { Route } from "next";

export const NAV_ITEMS: { href: Route; label: string; icon: LucideIcon; match?: string[] }[] = [
  { href: "/", label: "خانه", icon: House, match: ["/paths"] },
  { href: "/library", label: "مسیر مدیریت", icon: LibraryBig, match: ["/read"] },
  { href: "/community", label: "کامیونیتی", icon: UsersRound },
  // Saved items now open from the profile.
  { href: "/profile", label: "پروفایل", icon: UserRound, match: ["/saved"] },
];
