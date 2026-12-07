import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { LogoMark } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { AdminBottomNav, AdminSideNav } from "./nav";

/** Admin frame: same pattern as the learner app, with its own sections. */
export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh">
      <aside className="fixed inset-y-0 start-0 hidden w-60 flex-col gap-6 border-e bg-surface px-3 py-5 lg:flex">
        <div className="flex items-center gap-2.5 px-2">
          <LogoMark />
          <span className="leading-tight">
            <span className="block font-black">پنل مدیریت</span>
            <span className="block text-xs text-muted-foreground">روشن راه مدیران</span>
          </span>
        </div>
        <AdminSideNav />
        <div className="mt-auto space-y-1 border-t pt-3">
          <ThemeToggle withLabel />
          <Link
            href="/"
            className="flex h-11 items-center gap-3 rounded-lg px-3 text-muted-foreground hover:bg-surface-sunken hover:text-foreground"
          >
            <ArrowRight className="size-5" /> بازگشت به برنامه
          </Link>
        </div>
      </aside>

      <header className="sticky top-0 z-30 border-b bg-surface/90 pt-[env(safe-area-inset-top)] backdrop-blur lg:hidden">
        <div className="flex h-14 items-center justify-between ps-4 pe-1">
          <span className="flex items-center gap-2.5">
            <LogoMark className="size-8" />
            <span className="font-black">پنل مدیریت</span>
          </span>
          <span className="flex items-center">
            <ThemeToggle />
            <Link
              href="/"
              aria-label="بازگشت به برنامه"
              className="grid size-11 place-items-center rounded-lg text-muted-foreground active:bg-surface-sunken"
            >
              <ArrowRight className="size-5" />
            </Link>
          </span>
        </div>
      </header>

      <div className="lg:ps-60">
        <div className="mx-auto max-w-5xl px-4 pt-5 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:px-6 lg:px-10 lg:pt-10 lg:pb-14">
          {children}
        </div>
      </div>
      <AdminBottomNav />
    </div>
  );
}

/** Page title row with an optional action on the end side. */
export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0 space-y-1">
        <h1 className="text-display">{title}</h1>
        {description && <p className="text-sm leading-6 text-muted-foreground">{description}</p>}
      </div>
      {action}
    </header>
  );
}
