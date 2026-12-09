import { ArrowLeft, Check, Clock3 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createElement } from "react";
import { ContentThumb } from "@/components/learn/content-row";
import { TrackPhoto } from "@/components/learn/track-card";
import { BackButton } from "@/components/shell/app-bar";
import { buttonVariants } from "@/components/ui/button";
import { KIND_LABEL, LEVEL_LABEL, SLUG_RE, TRACK_KIND_LABEL } from "@/lib/labels";
import { toPersianDigits } from "@/lib/persian";
import { TONES, toneOf } from "@/lib/tones";
import { trackIcon } from "@/lib/track-icons";
import { cn } from "@/lib/utils";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { getTrack, getTrackTitle, type StepState } from "@/server/services/learning";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const track = SLUG_RE.test(slug) ? await getTrackTitle(db, slug) : null;
  return { title: track?.title ?? "مسیر" };
}

const STATE_LABEL: Record<StepState, string> = {
  done: "خوانده شد",
  in_progress: "در حال مطالعه",
  next: "گام بعدی",
  upcoming: "",
};

export default async function PathPage({ params }: Props) {
  const { slug } = await params;
  if (!SLUG_RE.test(slug)) notFound();
  const { user } = await requireUser();
  const data = await getTrack(db, slug, user.id);
  if (!data) notFound();

  const { track, steps, done, minutesLeft } = data;
  const pct = steps.length ? (done / steps.length) * 100 : 0;
  const focus = steps.find((s) => s.state === "in_progress" || s.state === "next");
  const finished = steps.length > 0 && done === steps.length;
  const cta = focus && (
    <Link
      href={`/read/${focus.slug}?path=${track.slug}`}
      className={buttonVariants({
        size: "lg",
        className: "h-13 w-full rounded-full shadow-float lg:w-auto",
      })}
    >
      {done === 0 && focus.state === "next" ? "شروع مسیر" : "ادامه مسیر"} <ArrowLeft />
    </Link>
  );

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* hero: bleeds to the screen edges on phones, under the status bar */}
      <header
        className={cn(
          "relative -mx-4 -mt-[calc(env(safe-area-inset-top)+0.75rem)] overflow-hidden rounded-b-[2rem] px-4 pt-[calc(env(safe-area-inset-top)+0.75rem)] pb-6 sm:-mx-6 sm:px-6 lg:mx-0 lg:mt-0 lg:rounded-3xl lg:p-8",
          TONES[toneOf(track.tone)].hero,
          track.coverMediaId && "text-white",
        )}
      >
        {track.coverMediaId ? (
          <TrackPhoto mediaId={track.coverMediaId} />
        ) : (
          createElement(trackIcon(track.icon), {
            "aria-hidden": true,
            strokeWidth: 1.1,
            className: "absolute -end-10 -bottom-10 size-56 opacity-10",
          })
        )}
        <BackButton
          href="/"
          label="خانه"
          className="relative bg-white/15 text-current shadow-none backdrop-blur-sm"
        />
        <div className="relative mt-6 space-y-2">
          <p className="text-sm font-bold opacity-75">{TRACK_KIND_LABEL[track.kind]}</p>
          <h1 className="text-[1.75rem] leading-tight font-black lg:text-display">{track.title}</h1>
          <p className="max-w-xl text-sm leading-7 opacity-85">{track.description}</p>
        </div>
        <div className="relative mt-5 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-bold">
              {finished
                ? "مسیر کامل شد"
                : `${toPersianDigits(done)} از ${toPersianDigits(steps.length)} گام`}
            </span>
            <span className="flex items-center gap-1 opacity-80">
              <Clock3 className="size-4" aria-hidden />
              {finished ? "آفرین!" : `حدود ${toPersianDigits(minutesLeft)} دقیقه`}
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(pct)}
            aria-label="پیشرفت مسیر"
            className="h-2 overflow-hidden rounded-full bg-white/20"
          >
            <div className="h-full rounded-full bg-white" style={{ width: `${pct}%` }} />
          </div>
        </div>
        {cta && <div className="relative mt-5 hidden lg:block">{cta}</div>}
      </header>

      <ol aria-label="گام‌های مسیر">
        {steps.map((step, i) => {
          const active = step.state === "next" || step.state === "in_progress";
          const last = i === steps.length - 1;
          return (
            <li key={step.id} className="relative flex gap-3 pb-3 sm:gap-4">
              {/* timeline rail */}
              {!last && (
                <span
                  aria-hidden
                  className={cn(
                    "absolute start-[1.1875rem] top-12 bottom-1 w-0.5 rounded-full",
                    step.state === "done" ? "bg-success/50" : "bg-border-strong/70",
                  )}
                />
              )}
              <span
                aria-hidden
                className={cn(
                  "relative z-10 mt-4 grid size-10 shrink-0 place-items-center rounded-full text-sm font-black",
                  step.state === "done" && "bg-success text-white dark:text-background",
                  active && "bg-primary text-primary-foreground ring-4 ring-primary/20",
                  step.state === "upcoming" && "bg-surface-sunken text-muted-foreground",
                )}
              >
                {step.state === "done" ? (
                  <Check className="size-5" />
                ) : (
                  <span className="figures">{toPersianDigits(step.position)}</span>
                )}
              </span>

              <Link
                href={`/read/${step.slug}?path=${track.slug}`}
                className={cn(
                  "flex min-w-0 flex-1 pressable items-center gap-3 rounded-2xl bg-surface p-3 shadow-soft",
                  active && "ring-2 ring-primary/40",
                  step.state === "done" && "opacity-85",
                )}
              >
                <ContentThumb
                  kind={step.kind}
                  title={step.title}
                  author={step.author}
                  coverId={step.coverMediaId}
                  className="w-14"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
                    {KIND_LABEL[step.kind]}
                    {STATE_LABEL[step.state] && (
                      <span
                        className={cn(
                          "font-bold",
                          step.state === "done" ? "text-success" : "text-highlight",
                        )}
                      >
                        · {STATE_LABEL[step.state]}
                      </span>
                    )}
                  </p>
                  <h2 className="leading-snug font-black">{step.title}</h2>
                  {step.note && (
                    <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
                      {step.note}
                    </p>
                  )}
                  <p className="flex flex-wrap items-center gap-x-2.5 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock3 className="size-3.5" aria-hidden />
                      {toPersianDigits(step.readMinutes)} دقیقه
                    </span>
                    <span>{LEVEL_LABEL[step.level]}</span>
                    {step.state === "in_progress" && (
                      <span className="font-bold text-highlight">
                        {toPersianDigits(step.sectionsDone)} از{" "}
                        {toPersianDigits(step.sectionsTotal)} بخش
                      </span>
                    )}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ol>

      {/* Phones: the main action floats above the tab bar, in thumb reach. */}
      {cta && (
        <div className="pointer-events-none sticky bottom-[calc(6.25rem+env(safe-area-inset-bottom))] z-20 lg:hidden">
          <div className="pointer-events-auto">{cta}</div>
        </div>
      )}
    </div>
  );
}
