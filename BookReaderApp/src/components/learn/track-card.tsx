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
        "grid size-11 shrink-0 place-items-center rounded-xl",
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

const pct = (t: TrackSummary) => (t.steps ? (t.done / t.steps) * 100 : 0);

/**
 * Hero card for a management style: the track's tone as a gradient, a large
 * faded icon, and progress on a light track. Sized for a swipeable shelf.
 */
export function TrackCard({ track, className }: { track: TrackSummary; className?: string }) {
  const tone = TONES[toneOf(track.tone)];
  const finished = track.steps > 0 && track.done === track.steps;
  return (
    <Link
      href={`/paths/${track.slug}`}
      className={cn(
        "relative flex min-h-48 pressable flex-col justify-between overflow-hidden rounded-3xl p-4 shadow-soft",
        tone.hero,
        className,
      )}
    >
      {createElement(trackIcon(track.icon), {
        "aria-hidden": true,
        strokeWidth: 1.25,
        className: "absolute -end-6 -top-6 size-36 opacity-15",
      })}
      <span className="relative grid size-10 place-items-center rounded-xl bg-white/15 backdrop-blur-sm">
        {createElement(trackIcon(track.icon), { className: "size-5", "aria-hidden": true })}
      </span>
      <div className="relative space-y-3">
        <div className="space-y-1">
          <h3 className="text-lg leading-snug font-black">{track.title}</h3>
          <p className="line-clamp-2 text-sm leading-6 opacity-80">{track.tagline}</p>
        </div>
        <div className="flex items-center gap-2.5">
          <Progress
            value={pct(track)}
            label={`پیشرفت ${track.title}`}
            className="bg-white/20"
            barClassName="bg-white"
          />
          <span className={cn("shrink-0 figures text-xs opacity-85", finished && "font-bold")}>
            {progressText(track)}
          </span>
        </div>
      </div>
    </Link>
  );
}

/** Square-ish tile for a category, two per row on phones. */
export function TrackSquare({ track }: { track: TrackSummary }) {
  const finished = track.steps > 0 && track.done === track.steps;
  return (
    <Link
      href={`/paths/${track.slug}`}
      className="flex h-full pressable flex-col gap-3 rounded-2xl bg-surface p-3.5 shadow-soft"
    >
      <TrackTile icon={track.icon} tone={track.tone} />
      <div className="min-w-0 flex-1 space-y-0.5">
        <h3 className="leading-snug font-black">{track.title}</h3>
        <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">{track.tagline}</p>
      </div>
      <div className="space-y-1.5">
        <p
          className={cn(
            "figures text-[0.7rem] text-muted-foreground",
            finished && "font-bold text-success",
          )}
        >
          {progressText(track)}
        </p>
        <Progress
          value={pct(track)}
          label={`پیشرفت ${track.title}`}
          className="h-1"
          barClassName={finished ? "bg-success" : TONES[toneOf(track.tone)].bar}
        />
      </div>
    </Link>
  );
}

/** Compact row for a track; one thumb-sized tap target per row. */
export function TrackRow({ track }: { track: TrackSummary }) {
  const finished = track.steps > 0 && track.done === track.steps;
  return (
    <Link
      href={`/paths/${track.slug}`}
      className="flex min-h-18 pressable items-center gap-3 rounded-2xl bg-surface px-3 py-3 shadow-soft"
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
        <Progress
          value={pct(track)}
          label={`پیشرفت ${track.title}`}
          barClassName={finished ? "bg-success" : TONES[toneOf(track.tone)].bar}
        />
      </div>
      <ChevronLeft className="size-5 shrink-0 text-muted-foreground" aria-hidden />
    </Link>
  );
}
