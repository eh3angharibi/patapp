import { TONES, type Tone } from "@/lib/tones";
import { cn } from "@/lib/utils";

/** Typographic cover until real cover images exist. */
export function BookCover({
  title,
  author,
  tone,
  className,
}: {
  title: string;
  author?: string | null;
  tone: Tone;
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "relative flex aspect-[3/4] shrink-0 flex-col justify-between overflow-hidden rounded-md p-2.5 shadow-card",
        TONES[tone].cover,
        className,
      )}
    >
      <span className="absolute inset-y-0 start-0 w-1.5 bg-black/20" />
      <span className="absolute inset-x-2.5 top-2.5 h-px bg-current opacity-30" />
      <p className="relative mt-2 line-clamp-4 text-[0.7rem] leading-snug font-black">{title}</p>
      {author && <p className="relative truncate text-[0.6rem] opacity-70">{author}</p>}
    </div>
  );
}
