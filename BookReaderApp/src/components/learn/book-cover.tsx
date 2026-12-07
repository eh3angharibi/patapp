import { TONES, type Tone } from "@/lib/tones";
import { cn } from "@/lib/utils";

/** Generated cover until real cover images exist. */
export function BookCover({
  title,
  author,
  tone,
  className,
}: {
  title: string;
  author?: string;
  tone: Tone;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex aspect-[3/4] flex-col justify-between overflow-hidden rounded-lg bg-gradient-to-br p-3 text-white shadow-card",
        TONES[tone].gradient,
        className,
      )}
    >
      <span className="absolute inset-y-0 right-0 w-2 bg-black/15" />
      <span className="absolute -bottom-6 -left-6 size-24 rounded-full bg-white/10" />
      <p className="relative text-sm leading-tight font-black">{title}</p>
      {author && <p className="relative text-[0.65rem] opacity-80">{author}</p>}
    </div>
  );
}
