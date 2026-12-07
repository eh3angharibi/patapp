import { ChevronRight } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Round icon button used in app bars (back, bookmark, share…). */
export function iconButtonClass(className?: string) {
  return cn(
    "pressable grid size-11 shrink-0 place-items-center rounded-full bg-surface text-foreground shadow-soft [&_svg]:size-5",
    className,
  );
}

export function BackButton({
  href,
  label,
  className,
}: {
  href: Route;
  label: string;
  className?: string;
}) {
  return (
    <Link href={href} aria-label={`بازگشت به ${label}`} className={iconButtonClass(className)}>
      <ChevronRight />
    </Link>
  );
}

/** Large title at the top of a tab screen, like a native app. */
export function PageHeader({
  title,
  subtitle,
  action,
  className,
  ...props
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
} & Omit<ComponentProps<"header">, "title">) {
  return (
    <header
      className={cn("flex min-h-14 items-end justify-between gap-3 pt-2", className)}
      {...props}
    >
      <div className="min-w-0 space-y-0.5">
        {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
        <h1 className="text-[1.75rem] leading-tight font-black lg:text-display">{title}</h1>
      </div>
      {action}
    </header>
  );
}

/** Heading of a block on a screen, with an optional "see all" link. */
export function SectionTitle({
  id,
  title,
  href,
  linkLabel = "همه",
}: {
  id?: string;
  title: string;
  href?: Route;
  linkLabel?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 id={id} className="text-lg font-black">
        {title}
      </h2>
      {href && (
        <Link
          href={href}
          className="-me-2 flex h-9 items-center gap-0.5 rounded-full px-2 text-sm font-bold text-primary active:bg-primary-soft"
        >
          {linkLabel}
          <ChevronRight className="size-4 rotate-180" aria-hidden />
        </Link>
      )}
    </div>
  );
}
