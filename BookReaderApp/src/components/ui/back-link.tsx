import { ChevronRight } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** "Back to …" link with a full 44px touch target. */
export function BackLink({
  href,
  label,
  className,
}: {
  href: Route;
  label: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "-ms-2 inline-flex h-11 max-w-full min-w-0 items-center gap-1 rounded-lg ps-1 pe-3 text-sm text-muted-foreground hover:text-foreground active:bg-surface-sunken",
        className,
      )}
    >
      <ChevronRight className="size-5 shrink-0" />
      <span className="truncate">{label}</span>
    </Link>
  );
}
