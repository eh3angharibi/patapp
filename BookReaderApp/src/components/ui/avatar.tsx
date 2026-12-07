import { cn } from "@/lib/utils";

/** Initial-letter avatar. */
export function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-full bg-primary-soft text-base font-black text-primary-soft-foreground",
        className,
      )}
    >
      {name.trim().charAt(0) || "؟"}
    </span>
  );
}
