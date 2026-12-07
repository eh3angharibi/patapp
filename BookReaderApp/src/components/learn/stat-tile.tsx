import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/** One figure in the learner report. */
export function StatTile({
  icon: Icon,
  label,
  value,
  unit,
  hint,
  className,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  unit?: string;
  hint?: string;
  className?: string;
}) {
  return (
    <Card className={cn("flex flex-col gap-3 p-4", className)}>
      <div className="flex items-center justify-between gap-2 text-muted-foreground">
        <span className="text-sm">{label}</span>
        <Icon className="size-4 shrink-0" aria-hidden />
      </div>
      <p className="flex items-baseline gap-1.5">
        <span className="figures text-2xl font-black tracking-tight">{value}</span>
        {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
      </p>
      {hint && <p className="-mt-2 text-xs text-muted-foreground">{hint}</p>}
    </Card>
  );
}
