import { cn } from "@/lib/utils";

/** Initial-letter avatar on a tone derived from the name. */
export function Avatar({ name, className }: { name: string; className?: string }) {
  const tones = [
    "bg-insight-200 text-insight-900",
    "bg-growth-200 text-growth-900",
    "bg-streak-200 text-streak-900",
    "bg-audio-200 text-audio-900",
    "bg-plum-200 text-plum-900",
  ];
  const sum = [...name].reduce((a, ch) => a + ch.charCodeAt(0), 0);
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-full text-base font-black",
        tones[sum % tones.length],
        className,
      )}
    >
      {name.trim().charAt(0) || "؟"}
    </span>
  );
}
