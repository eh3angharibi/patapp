import Link from "next/link";
import type { ReactNode } from "react";
import { StreakPill, XpPill } from "@/components/learn/stat-pill";
import { Logo, LogoMark } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Avatar } from "@/components/ui/avatar";
import { LayoutDashboard } from "lucide-react";
import { BottomNav, SideNav } from "./nav";

type ShellUser = { name: string; role?: string | null };
type ShellStats = { streakDays: number; activeToday: boolean; xp: number };

/**
 * Learner app frame.
 * - mobile:  top bar with streak/XP + bottom tab bar
 * - desktop: side rail with nav on the start (right) side
 */
export function AppShell({
  user,
  stats,
  children,
}: {
  user: ShellUser;
  stats: ShellStats;
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh">
      {/* desktop side rail */}
      <aside className="fixed inset-y-0 start-0 hidden w-64 flex-col gap-8 border-e-2 bg-background px-4 py-6 lg:flex">
        <Logo className="px-2" />
        <SideNav />
        <div className="mt-auto space-y-1">
          {user.role === "admin" && (
            <Link
              href="/admin"
              className="flex h-12 items-center gap-3 rounded-xl px-4 font-bold text-muted-foreground hover:bg-surface-sunken hover:text-foreground"
            >
              <LayoutDashboard className="size-5" /> پنل مدیریت
            </Link>
          )}
          <ThemeToggle withLabel />
          <Link
            href="/profile"
            className="flex items-center gap-3 rounded-xl p-2 hover:bg-surface-sunken"
          >
            <Avatar name={user.name} />
            <span className="truncate font-bold">{user.name}</span>
          </Link>
        </div>
      </aside>

      {/* mobile top bar */}
      <header className="sticky top-0 z-30 border-b-2 bg-background/90 backdrop-blur lg:hidden">
        <div className="mx-auto flex h-14 max-w-md items-center justify-between px-3">
          <Link href="/" aria-label="خانه">
            <LogoMark className="size-9" />
          </Link>
          <div className="flex items-center">
            <StreakPill days={stats.streakDays} activeToday={stats.activeToday} />
            <XpPill xp={stats.xp} />
          </div>
        </div>
      </header>

      <div className="lg:ps-64">
        <div className="mx-auto max-w-5xl px-4 pt-6 pb-28 lg:px-10 lg:pt-10 lg:pb-12">
          {children}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
