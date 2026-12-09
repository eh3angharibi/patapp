import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { createElement } from "react";
import { Progress } from "@/components/ui/progress";
import { ProgressRing } from "@/components/ui/progress-ring";
import { mediaUrl } from "@/lib/media";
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
        "grid size-11 shrink-0 place-items-center rounded-full",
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
 * A track's photo filling its card, darkened towards the text so white type
 * stays readable whatever the image.
 */
export function TrackPhoto({ mediaId, className }: { mediaId: string; className?: string }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- served by our auth-checked route */}
      <img
        src={mediaUrl(mediaId)}
        alt=""
        loading="lazy"
        decoding="async"
        className={cn("absolute inset-0 size-full object-cover", className)}
      />
      <span
        aria-hidden
        className="absolute inset-0 bg-linear-to-t from-black/80 via-black/35 to-black/10"
      />
    </>
  );
}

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
        track.coverMediaId && "text-white",
        className,
      )}
    >
      {track.coverMediaId ? (
        <TrackPhoto mediaId={track.coverMediaId} />
      ) : (
        createElement(trackIcon(track.icon), {
          "aria-hidden": true,
          strokeWidth: 1.25,
          className: "absolute -end-6 -top-6 size-36 opacity-15",
        })
      )}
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

/**
 * A track as a circle, no card: the tone-coloured icon inside a progress
 * ring, with the title underneath. Used for the category row on home.
 */
export function TrackBubble({ track }: { track: TrackSummary }) {
  const finished = track.steps > 0 && track.done === track.steps;
  return (
    <Link
      href={`/paths/${track.slug}`}
      className="flex pressable flex-col items-center gap-2 text-center"
    >
      <ProgressRing
        value={pct(track)}
        size={84}
        stroke={3}
        label={`پیشرفت ${track.title}`}
        barClassName={finished ? "stroke-success" : "stroke-highlight"}
      >
        {track.coverMediaId ? (
          // eslint-disable-next-line @next/next/no-img-element -- served by our auth-checked route
          <img
            src={mediaUrl(track.coverMediaId)}
            alt=""
            loading="lazy"
            decoding="async"
            className="size-[4.25rem] rounded-full bg-surface-sunken object-cover"
          />
        ) : (
          <span
            className={cn(
              "grid size-[4.25rem] place-items-center rounded-full",
              TONES[toneOf(track.tone)].tile,
            )}
          >
            {createElement(trackIcon(track.icon), { className: "size-7", "aria-hidden": true })}
          </span>
        )}
      </ProgressRing>
      <span className="space-y-0.5">
        <span className="line-clamp-2 block text-sm leading-5 font-bold">{track.title}</span>
        <span
          className={cn(
            "block figures text-[0.7rem] text-muted-foreground",
            finished && "font-bold text-success",
          )}
        >
          {progressText(track)}
        </span>
      </span>
    </Link>
  );
}
