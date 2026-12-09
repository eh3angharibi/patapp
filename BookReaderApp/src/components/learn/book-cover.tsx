import { Newspaper } from "lucide-react";
import { TONES, type Tone } from "@/lib/tones";
import { cn } from "@/lib/utils";

/**
 * Typographic cover until a real cover image exists. Books look like a bound
 * volume (spine, rule, title, author); articles get the same shape with a
 * small masthead, so shelves never show an empty grey box.
 * It scales with its width (container queries), from list thumbnails to grid tiles.
 */
export function BookCover({
  title,
  author,
  tone,
  kind = "book_summary",
  className,
}: {
  title: string;
  author?: string | null;
  tone: Tone;
  kind?: "book_summary" | "article";
  className?: string;
}) {
  const article = kind === "article";
  return (
    <div
      aria-hidden
      className={cn(
        "@container relative flex aspect-[3/4] shrink-0 flex-col justify-between overflow-hidden rounded-md shadow-cover",
        TONES[tone].hero,
        className,
      )}
    >
      {/* decorative: a large soft disc, like a printed jacket */}
      <span className="absolute -end-1/3 -bottom-1/4 aspect-square w-full rounded-full bg-white/8" />
      {!article && (
        <span className="absolute inset-y-0 start-0 w-[6%] bg-black/25 shadow-[1px_0_0_rgb(255_255_255/0.12)]" />
      )}

      <div className="relative space-y-1 p-[9%] ps-[14%] @min-[7rem]:space-y-2 @min-[7rem]:p-[13%]">
        {article ? (
          <span className="flex items-center gap-1 text-[0.55rem] font-bold opacity-75 @min-[7rem]:text-xs">
            <Newspaper className="size-[1.2em]" /> مقاله
          </span>
        ) : (
          <span className="block h-px w-1/3 bg-current opacity-40" />
        )}
        <p className="line-clamp-4 text-[0.68rem] leading-snug font-black @min-[7rem]:text-sm @min-[7rem]:leading-normal @min-[10rem]:text-base">
          {title}
        </p>
      </div>
      {author && (
        <p className="relative truncate p-[9%] ps-[14%] text-[0.58rem] opacity-70 @min-[7rem]:p-[13%] @min-[7rem]:text-xs">
          {author}
        </p>
      )}
    </div>
  );
}
