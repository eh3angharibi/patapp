import type { Session } from "@/server/auth";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";

export function SiteHeader({ user }: { user?: Session["user"] }) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-2 px-4">
        <Logo />
        <div className="flex items-center gap-1">
          <ThemeToggle />
          {user && <UserMenu name={user.name} isAdmin={user.role === "admin"} />}
        </div>
      </div>
    </header>
  );
}
