"use client";

import { LayoutDashboard, LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function UserMenu({ name, isAdmin }: { name: string; isAdmin: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function signOut() {
    setPending(true);
    await authClient.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <div className="flex items-center gap-1">
      <span className="hidden px-2 text-sm text-muted-foreground sm:inline">{name}</span>
      {isAdmin && (
        <Link
          href="/admin"
          className={buttonVariants({ variant: "ghost", size: "icon" })}
          aria-label="پنل مدیریت"
          title="پنل مدیریت"
        >
          <LayoutDashboard />
        </Link>
      )}
      <Button
        variant="ghost"
        size="icon"
        aria-label="خروج"
        title="خروج"
        disabled={pending}
        onClick={signOut}
      >
        <LogOut />
      </Button>
    </div>
  );
}
