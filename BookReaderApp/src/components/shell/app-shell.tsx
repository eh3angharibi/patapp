import { LayoutDashboard } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Avatar } from "@/components/ui/avatar";
import { ActivityTracker } from "./activity-tracker";
import { BottomNav, SideNav } from "./nav";

type ShellUser = { name: string; role?: string | null };

/**
 * Learner app frame.
 * - mobile:  slim top bar + bottom tab bar
 * - desktop: side rail with nav on the start (right) side
 */
export function AppShell({ user, children }: { user: ShellUser; children: ReactNode }) {
  return (
    <div className="min-h-dvh">
      <ActivityTracker />

      {/* desktop side rail */}
      <aside className="fixed inset-y-0 start-0 hidden w-60 flex-col gap-8 border-e bg-surface px-3 py-5 lg:flex">
        <Logo className="px-2" />
        <SideNav />
        <div className="mt-auto space-y-1 border-t pt-3">
          {user.role === "admin" && (
            <Link
              href="/admin"
              className="flex h-10 items-center gap-3 rounded-lg px-3 text-muted-foreground hover:bg-surface-sunken hover:text-foreground"
            >
              <LayoutDashboard className="size-5" /> پنل مدیریت
            </Link>
          )}
          <ThemeToggle withLabel />
          <Link
            href="/profile"
            className="flex items-center gap-3 rounded-lg p-2 hover:bg-surface-sunken"
          >
            <Avatar name={user.name} className="size-8 text-sm" />
            <span className="truncate text-sm font-bold">{user.name}</span>
          </Link>
        </div>
      </aside>

      {/* mobile top bar */}
      <header className="sticky top-0 z-30 border-b bg-surface/90 pt-[env(safe-area-inset-top)] backdrop-blur lg:hidden">
        <div className="mx-auto flex h-14 max-w-2xl items-center justify-between ps-4 pe-2">
          <Logo className="h-11" />
          <Link
            href="/profile"
            aria-label="پروفایل"
            className="grid size-11 place-items-center rounded-full active:bg-surface-sunken"
          >
            <Avatar name={user.name} className="size-8 text-sm" />
          </Link>
        </div>
      </header>

      <div className="lg:ps-60">
        {/* Room for the tab bar; focused screens (data-focus) have their own bottom bar. */}
        <div className="mx-auto max-w-5xl px-4 pt-5 pb-[calc(5.5rem+env(safe-area-inset-bottom))] has-[[data-focus]]:pb-0 sm:px-6 lg:px-10 lg:pt-10 lg:pb-14 lg:has-[[data-focus]]:pb-14">
          {children}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
