import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import type { Session } from "@/server/auth";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";

/** Simple header for pages outside the learner shell (admin). */
export function SiteHeader({ user }: { user?: Session["user"] }) {
  return (
    <header className="sticky top-0 z-40 border-b-2 bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4">
        <Logo />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {user && (
            <Link href="/profile" aria-label="پروفایل">
              <Avatar name={user.name} />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
