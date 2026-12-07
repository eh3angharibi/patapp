import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { createElement } from "react";
import { Progress } from "@/components/ui/progress";
import { toPersianDigits } from "@/lib/persian";
import { TONES, toneOf } from "@/lib/tones";
import { trackIcon } from "@/lib/track-icons";
import { cn } from "@/lib/utils";
import type { TrackSummary } from "@/server/services/learning";

export function TrackTile({
  icon,
  tone,
  className,
}: {
  icon: string;
  tone: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "grid size-11 shrink-0 place-items-center rounded-lg",
        TONES[toneOf(tone)].tile,
        className,
      )}
    >
      {createElement(trackIcon(icon), { className: "size-5", "aria-hidden": true })}
    </span>
  );
}

/** A category or style on the dashboard; opens its path. */
export function TrackCard({ track }: { track: TrackSummary }) {
  const pct = track.steps ? (track.done / track.steps) * 100 : 0;
  const finished = track.steps > 0 && track.done === track.steps;
  return (
    <Link
      href={`/paths/${track.slug}`}
      className="group flex flex-col gap-4 rounded-xl border bg-surface p-4 shadow-card transition-colors hover:border-border-strong"
    >
      <div className="flex items-start gap-3">
        <TrackTile icon={track.icon} tone={track.tone} />
        <div className="min-w-0 flex-1">
          <h3 className="font-black">{track.title}</h3>
          <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{track.tagline}</p>
        </div>
        <ChevronLeft className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-x-0.5" />
      </div>
      <div className="mt-auto space-y-1.5">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{toPersianDigits(track.steps)} گام</span>
          <span className={cn(finished && "font-bold text-success")}>
            {finished
              ? "تکمیل شد"
              : track.done > 0
                ? `${toPersianDigits(track.done)} از ${toPersianDigits(track.steps)}`
                : "شروع نشده"}
          </span>
        </div>
        <Progress
          value={pct}
          label={`پیشرفت ${track.title}`}
          barClassName={finished ? "bg-success" : TONES[toneOf(track.tone)].bar}
        />
      </div>
    </Link>
  );
}
