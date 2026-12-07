import { NotebookText } from "lucide-react";
import { toPersianDigits } from "@/lib/persian";
import { TONES, type Tone } from "@/lib/tones";
import { cn } from "@/lib/utils";

/** Header of a unit (one book) on the path, like Duolingo's unit card. */
export function UnitBanner({
  index,
  title,
  subtitle,
  tone,
}: {
  index: number;
  title: string;
  subtitle: string;
  tone: Tone;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 rounded-2xl p-4 shadow-[0_4px_0_var(--edge)] sm:p-5",
        TONES[tone].solid,
      )}
    >
      <div className="min-w-0 space-y-1">
        <p className="text-sm font-bold opacity-85">بخش {toPersianDigits(index)}</p>
        <h2 className="truncate text-xl font-black">{title}</h2>
        <p className="line-clamp-1 text-sm opacity-90">{subtitle}</p>
      </div>
      <button
        type="button"
        aria-label={`خلاصه کتاب ${title}`}
        className="grid size-12 shrink-0 place-items-center rounded-xl border-2 border-white/30 bg-white/10 transition-colors hover:bg-white/20"
      >
        <NotebookText className="size-6" />
      </button>
    </div>
  );
}
