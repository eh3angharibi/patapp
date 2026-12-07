import { ArrowLeft, Check, Clock3 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentThumb } from "@/components/learn/content-row";
import { TrackTile } from "@/components/learn/track-card";
import { BackLink } from "@/components/ui/back-link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { ProgressRing } from "@/components/ui/progress-ring";
import { KIND_LABEL, LEVEL_LABEL, SLUG_RE, TRACK_KIND_LABEL } from "@/lib/labels";
import { toPersianDigits } from "@/lib/persian";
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

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <BackLink href="/" label="خانه" />

      <header className="space-y-4">
        <div className="flex items-center gap-3">
          <TrackTile
            icon={track.icon}
            tone={track.tone}
            className="size-12 sm:size-14 [&_svg]:size-6"
          />
          <div className="min-w-0 space-y-0.5">
            <p className="text-sm text-muted-foreground">{TRACK_KIND_LABEL[track.kind]}</p>
            <h1 className="text-display">{track.title}</h1>
          </div>
        </div>
        <p className="max-w-xl leading-7 text-muted-foreground">{track.description}</p>

        <div className="flex items-center gap-3 rounded-xl border bg-surface p-3 sm:p-4">
          <ProgressRing
            value={pct}
            size={52}
            stroke={4}
            label="پیشرفت مسیر"
            barClassName={finished ? "stroke-success" : "stroke-primary"}
          >
            <span className="figures text-xs font-black">{toPersianDigits(Math.round(pct))}٪</span>
          </ProgressRing>
          <div className="min-w-0 flex-1 space-y-0.5">
            <p className="font-bold">
              {toPersianDigits(done)} از {toPersianDigits(steps.length)} گام
            </p>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Clock3 className="size-4 shrink-0" />
              {finished
                ? "این مسیر را کامل کرده‌اید."
                : `حدود ${toPersianDigits(minutesLeft)} دقیقه تا پایان`}
            </p>
          </div>
          {/* Wide screens: the action sits here. Phones: a bar above the tab bar. */}
          <div className="hidden lg:block">
            {focus && (
              <Link
                href={`/read/${focus.slug}?path=${track.slug}`}
                className={buttonVariants({ size: "lg", className: "w-full lg:w-auto" })}
              >
                {done === 0 && focus.state === "next" ? "شروع مسیر" : "ادامه مسیر"} <ArrowLeft />
              </Link>
            )}
          </div>
        </div>
      </header>

      <ol aria-label="گام‌های مسیر" className="relative">
        {steps.map((step, i) => {
          const active = step.state === "next" || step.state === "in_progress";
          const last = i === steps.length - 1;
          return (
            <li key={step.id} className="relative flex gap-3 pb-3 sm:gap-4 sm:pb-4">
              {/* timeline rail */}
              {!last && (
                <span
                  aria-hidden
                  className={cn(
                    "absolute start-[0.96875rem] top-11 bottom-0 w-px sm:start-[1.21875rem]",
                    step.state === "done" ? "bg-success/50" : "bg-border-strong",
                  )}
                />
              )}
              <span
                aria-hidden
                className={cn(
                  "relative z-10 mt-3 grid size-8 shrink-0 place-items-center rounded-full border text-sm font-black sm:mt-0 sm:size-10",
                  step.state === "done" &&
                    "border-success bg-success text-white dark:text-background",
                  active &&
                    "border-primary bg-primary text-primary-foreground ring-4 ring-primary/15",
                  step.state === "upcoming" &&
                    "border-border-strong bg-surface text-muted-foreground",
                )}
              >
                {step.state === "done" ? (
                  <Check className="size-4 sm:size-5" />
                ) : (
                  toPersianDigits(step.position)
                )}
              </span>

              <Link
                href={`/read/${step.slug}?path=${track.slug}`}
                className={cn(
                  "group flex min-w-0 flex-1 gap-4 rounded-xl border bg-surface p-3.5 transition-colors hover:border-border-strong active:bg-surface-sunken sm:p-4",
                  active && "border-primary/40 shadow-card",
                )}
              >
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs text-muted-foreground">
                      گام {toPersianDigits(step.position)}
                    </span>
                    <Badge variant={step.kind === "book_summary" ? "primary" : "neutral"}>
                      {KIND_LABEL[step.kind]}
                    </Badge>
                    {STATE_LABEL[step.state] && (
                      <Badge variant={step.state === "done" ? "success" : "highlight"}>
                        {STATE_LABEL[step.state]}
                      </Badge>
                    )}
                  </div>
                  <h2 className="leading-snug font-black">{step.title}</h2>
                  {step.author && <p className="text-sm text-muted-foreground">{step.author}</p>}
                  {step.note && (
                    <p className="text-sm text-muted-foreground">
                      <span className="text-foreground/80">چرا این گام: </span>
                      {step.note}
                    </p>
                  )}
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock3 className="size-3.5" /> {toPersianDigits(step.readMinutes)} دقیقه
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
                <ContentThumb
                  kind={step.kind}
                  title={step.title}
                  author={step.author}
                  coverId={step.coverMediaId}
                  className="hidden w-16 sm:flex sm:grid"
                />
              </Link>
            </li>
          );
        })}
      </ol>

      {focus && (
        <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 -mx-4 border-t bg-background/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:hidden">
          {focus && (
            <Link
              href={`/read/${focus.slug}?path=${track.slug}`}
              className={buttonVariants({ size: "lg", className: "w-full lg:w-auto" })}
            >
              {done === 0 && focus.state === "next" ? "شروع مسیر" : "ادامه مسیر"} <ArrowLeft />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
