import { LayoutDashboard } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Avatar } from "@/components/ui/avatar";
import { isAdminUser } from "@/lib/admin-access";
import { ActivityTracker } from "./activity-tracker";
import { BottomNav, SideNav } from "./nav";

type ShellUser = {
  name: string;
  role?: string | null;
  phoneNumber?: string | null;
  phoneNumberVerified?: boolean | null;
};

/**
 * Learner app frame.
 * - mobile:  no web header; each screen draws its own app bar (large title,
 *            or back + actions), with a floating tab bar at the bottom
 * - desktop: side rail with nav on the start (right) side
 */
export function AppShell({ user, children }: { user: ShellUser; children: ReactNode }) {
  return (
    <div className="min-h-dvh">
      <ActivityTracker />

      {/* desktop side rail */}
      <aside className="fixed inset-y-0 start-0 hidden w-64 flex-col gap-8 border-e bg-surface px-3 py-5 lg:flex">
        <Logo className="px-2" />
        <SideNav />
        <div className="mt-auto space-y-1 border-t pt-3">
          {isAdminUser(user) && (
            <Link
              href="/admin"
              className="flex h-10 items-center gap-3 rounded-xl px-3 text-muted-foreground hover:bg-surface-sunken hover:text-foreground"
            >
              <LayoutDashboard className="size-5" /> پنل مدیریت
            </Link>
          )}
          <ThemeToggle withLabel />
          <Link
            href="/profile"
            className="flex items-center gap-3 rounded-xl p-2 hover:bg-surface-sunken"
          >
            <Avatar name={user.name} className="size-8 text-sm" />
            <span className="truncate text-sm font-bold">{user.name}</span>
          </Link>
        </div>
      </aside>

      <div className="lg:ps-64">
        {/* Room for the floating tab bar; focused screens (data-focus) have their own bottom bar. */}
        <main className="mx-auto max-w-5xl animate-rise px-4 pt-[calc(env(safe-area-inset-top)+0.75rem)] pb-[calc(7rem+env(safe-area-inset-bottom))] has-[[data-focus]]:pb-0 sm:px-6 lg:px-10 lg:pt-10 lg:pb-14 lg:has-[[data-focus]]:pb-14">
          {children}
        </main>
      </div>

      <BottomNav />
    </div>
  );
}
