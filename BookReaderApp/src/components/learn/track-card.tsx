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

function progressText(track: TrackSummary) {
  if (track.steps > 0 && track.done === track.steps) return "تکمیل شد";
  if (track.done > 0)
    return `${toPersianDigits(track.done)} از ${toPersianDigits(track.steps)} گام`;
  return `${toPersianDigits(track.steps)} گام`;
}

function TrackProgress({ track }: { track: TrackSummary }) {
  const finished = track.steps > 0 && track.done === track.steps;
  return (
    <Progress
      value={track.steps ? (track.done / track.steps) * 100 : 0}
      label={`پیشرفت ${track.title}`}
      barClassName={finished ? "bg-success" : TONES[toneOf(track.tone)].bar}
    />
  );
}

/** Card for a management style; sized for a horizontal carousel on phones. */
export function TrackCard({ track, className }: { track: TrackSummary; className?: string }) {
  const finished = track.steps > 0 && track.done === track.steps;
  return (
    <Link
      href={`/paths/${track.slug}`}
      className={cn(
        "flex flex-col gap-4 rounded-xl border bg-surface p-4 shadow-card transition-colors hover:border-border-strong active:bg-surface-sunken",
        className,
      )}
    >
      <TrackTile icon={track.icon} tone={track.tone} />
      <div className="min-w-0 flex-1 space-y-1">
        <h3 className="font-black">{track.title}</h3>
        <p className="line-clamp-2 text-sm leading-6 text-muted-foreground">{track.tagline}</p>
      </div>
      <div className="space-y-2">
        <p className={cn("text-xs text-muted-foreground", finished && "font-bold text-success")}>
          {progressText(track)}
        </p>
        <TrackProgress track={track} />
      </div>
    </Link>
  );
}

/** Compact row for a category; one thumb-sized tap target per row. */
export function TrackRow({ track }: { track: TrackSummary }) {
  const finished = track.steps > 0 && track.done === track.steps;
  return (
    <Link
      href={`/paths/${track.slug}`}
      className="flex min-h-18 items-center gap-3 rounded-xl border bg-surface px-3 py-3 shadow-card transition-colors hover:border-border-strong active:bg-surface-sunken"
    >
      <TrackTile icon={track.icon} tone={track.tone} />
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="truncate font-black">{track.title}</h3>
          <span
            className={cn(
              "shrink-0 text-xs text-muted-foreground",
              finished && "font-bold text-success",
            )}
          >
            {progressText(track)}
          </span>
        </div>
        <p className="truncate text-sm text-muted-foreground">{track.tagline}</p>
        <TrackProgress track={track} />
      </div>
      <ChevronLeft className="size-5 shrink-0 text-muted-foreground" aria-hidden />
    </Link>
  );
}
