import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-4 px-6 py-16 text-center">
      <span className="grid size-20 animate-float place-items-center rounded-3xl bg-accent-soft text-accent-soft-foreground">
        <Icon className="size-9" />
      </span>
      <div className="space-y-1.5">
        <h2 className="text-xl font-black">{title}</h2>
        <p className="max-w-xs text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}
