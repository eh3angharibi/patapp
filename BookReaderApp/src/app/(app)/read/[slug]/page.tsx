import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  CircleCheck,
  Clock3,
  Headphones,
} from "lucide-react";
import type { Metadata, Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentThumb } from "@/components/learn/content-row";
import { RichText } from "@/components/learn/rich-text";
import { BackLink } from "@/components/ui/back-link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SubmitButton } from "@/components/ui/submit-button";
import { KIND_LABEL, LEVEL_LABEL, SLUG_RE } from "@/lib/labels";
import { mediaUrl } from "@/lib/media";
import { toPersianDigits } from "@/lib/persian";
import { cn } from "@/lib/utils";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { contents } from "@/server/db/schema";
import {
  getNextStep,
  getReadable,
  getTrackTitle,
  tracksContaining,
} from "@/server/services/learning";
import { and, eq } from "drizzle-orm";
import { readSectionAction, toggleBookmarkAction } from "./actions";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ s?: string; path?: string; done?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!SLUG_RE.test(slug)) return {};
  const [row] = await db
    .select({ title: contents.title })
    .from(contents)
    .where(and(eq(contents.slug, slug), eq(contents.status, "published")));
  return { title: row?.title };
}

export default async function ReaderPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  if (!SLUG_RE.test(slug)) notFound();
  const { user } = await requireUser();

  const data = await getReadable(db, slug, user.id);
  if (!data || data.sections.length === 0) notFound();
  const { content, sections, doneSectionIds, completedAt, bookmarked } = data;

  const pathSlug = sp.path && SLUG_RE.test(sp.path) ? sp.path : undefined;
  const track = pathSlug ? await getTrackTitle(db, pathSlug) : null;
  const pathQuery = track ? `&path=${track.slug}` : "";

  const back = track
    ? { href: `/paths/${track.slug}` as Route, label: track.title }
    : { href: "/library" as Route, label: "کتابخانه" };

  const bookmark = (
    <form action={toggleBookmarkAction.bind(null, content.id, content.slug)}>
      <SubmitButton
        variant={bookmarked ? "soft" : "secondary"}
        size="icon"
        className="sm:w-auto sm:px-4"
        aria-pressed={bookmarked}
        aria-label={bookmarked ? "حذف از نشان‌شده‌ها" : "نشان کردن"}
      >
        {bookmarked ? <BookmarkCheck /> : <Bookmark />}
        <span className="hidden sm:inline">{bookmarked ? "نشان شده" : "نشان کن"}</span>
      </SubmitButton>
    </form>
  );

  // ── Completion view ─────────────────────────────────────────────────
  if (sp.done === "1" && completedAt) {
    const [next, inTracks] = await Promise.all([
      track ? getNextStep(db, track.slug, content.id) : null,
      track ? [] : tracksContaining(db, content.id),
    ]);
    return (
      <div className="mx-auto max-w-xl space-y-6 py-6">
        <Card className="space-y-5 p-6 text-center sm:p-8">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-success-soft text-success">
            <CircleCheck className="size-7" />
          </span>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              {KIND_LABEL[content.kind]} را به پایان رساندید
            </p>
            <h1 className="text-xl font-black">{content.title}</h1>
            <p className="text-sm text-muted-foreground">
              در گزارش شما ثبت شد. {bookmarked ? "" : "اگر می‌خواهید بعداً مرورش کنید، نشانش کنید."}
            </p>
          </div>
          <div className="flex justify-center">{bookmark}</div>
        </Card>

        {next ? (
          <Card className="space-y-4 p-5">
            <p className="text-sm font-bold text-highlight">گام بعدی مسیر «{next.trackTitle}»</p>
            <div className="flex items-center gap-4">
              <ContentThumb
                kind={next.kind}
                title={next.title}
                author={next.author}
                coverId={next.coverMediaId}
              />
              <div className="min-w-0 space-y-1">
                <Badge variant={next.kind === "book_summary" ? "primary" : "neutral"}>
                  {KIND_LABEL[next.kind]}
                </Badge>
                <h2 className="font-black">{next.title}</h2>
                <p className="text-xs text-muted-foreground">
                  {toPersianDigits(next.readMinutes)} دقیقه · {LEVEL_LABEL[next.level]}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/read/${next.slug}?path=${track!.slug}`}
                className={buttonVariants({ className: "flex-1" })}
              >
                شروع گام بعد <ArrowLeft />
              </Link>
              <Link href={back.href} className={buttonVariants({ variant: "secondary" })}>
                مشاهده مسیر
              </Link>
            </div>
          </Card>
        ) : (
          <div className="flex flex-wrap justify-center gap-2">
            {track ? (
              <Link href={back.href} className={buttonVariants()}>
                بازگشت به مسیر «{track.title}»
              </Link>
            ) : (
              inTracks.slice(0, 2).map((t) => (
                <Link
                  key={t.slug}
                  href={`/paths/${t.slug}`}
                  className={buttonVariants({ variant: "secondary" })}
                >
                  مسیر «{t.title}»
                </Link>
              ))
            )}
            <Link href="/" className={buttonVariants({ variant: track ? "secondary" : "primary" })}>
              خانه
            </Link>
          </div>
        )}
      </div>
    );
  }

  // ── Reading view ────────────────────────────────────────────────────
  const firstUnread = sections.findIndex((s) => !doneSectionIds.has(s.id));
  const requested = Number.parseInt(sp.s ?? "", 10);
  const index = Number.isInteger(requested)
    ? Math.min(Math.max(requested, 1), sections.length) - 1
    : Math.max(firstUnread, 0);
  const section = sections[index]!;
  const isLast = index === sections.length - 1;

  return (
    <article data-focus className="mx-auto max-w-2xl space-y-6 sm:space-y-8">
      <div className="flex items-center justify-between gap-3">
        <BackLink href={back.href} label={back.label} />
        {bookmark}
      </div>

      <header className="flow-root space-y-3 border-b pb-5 sm:pb-6">
        {content.coverMediaId && (
          // eslint-disable-next-line @next/next/no-img-element -- served by our auth-checked route
          <img
            src={mediaUrl(content.coverMediaId)}
            alt=""
            className="float-end ms-4 mb-2 aspect-[3/4] w-20 rounded-md bg-surface-sunken object-cover shadow-card sm:w-28"
          />
        )}
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant={content.kind === "book_summary" ? "primary" : "neutral"}>
            {KIND_LABEL[content.kind]}
          </Badge>
          <Badge variant="outline">{LEVEL_LABEL[content.level]}</Badge>
          {completedAt && (
            <Badge variant="success">
              <CircleCheck /> خوانده شد
            </Badge>
          )}
        </div>
        <h1 className="text-display">{content.title}</h1>
        {content.subtitle && (
          <p className="leading-7 text-muted-foreground sm:text-lg">{content.subtitle}</p>
        )}
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          {content.author && <span>{content.author}</span>}
          <span className="flex items-center gap-1">
            <Clock3 className="size-4" /> {toPersianDigits(content.readMinutes)} دقیقه مطالعه
          </span>
        </p>
      </header>

      {sections.length > 1 && (
        <nav aria-label="بخش‌ها" className="space-y-0.5">
          <p className="text-xs text-muted-foreground">
            بخش {toPersianDigits(index + 1)} از {toPersianDigits(sections.length)}
          </p>
          <ol className="flex gap-1.5">
            {sections.map((s, i) => (
              <li key={s.id} className="flex-1">
                <Link
                  href={`/read/${content.slug}?s=${i + 1}${pathQuery}` as Route}
                  aria-label={`بخش ${toPersianDigits(i + 1)}: ${s.title}`}
                  aria-current={i === index ? "step" : undefined}
                  className="flex h-11 items-center"
                >
                  <span
                    className={cn(
                      "block h-1 w-full rounded-full",
                      i === index
                        ? "bg-primary"
                        : doneSectionIds.has(s.id)
                          ? "bg-success/60"
                          : "bg-surface-sunken",
                    )}
                  />
                </Link>
              </li>
            ))}
          </ol>
        </nav>
      )}

      <section className="space-y-5">
        <h2 className="text-xl leading-9 font-black">{section.title}</h2>
        {section.audioMediaId && (
          <div className="space-y-2 rounded-xl border bg-surface p-3 shadow-card">
            <p className="flex items-center gap-2 text-sm font-bold">
              <Headphones className="size-4 text-muted-foreground" aria-hidden />
              {section.audioTitle || "نسخه صوتی این بخش"}
            </p>
            <audio
              controls
              preload="none"
              src={mediaUrl(section.audioMediaId)}
              className="w-full"
            />
          </div>
        )}
        {section.imageMediaId && (
          <figure className="space-y-2">
            {/* eslint-disable-next-line @next/next/no-img-element -- served by our auth-checked route */}
            <img
              src={mediaUrl(section.imageMediaId)}
              alt={section.imageAlt}
              loading="lazy"
              decoding="async"
              className="w-full rounded-lg border bg-surface-sunken"
            />
            {section.imageCaption && (
              <figcaption className="text-center text-sm text-muted-foreground">
                {section.imageCaption}
              </figcaption>
            )}
          </figure>
        )}
        <RichText doc={section.body} />
      </section>

      {/* Phones: a bar pinned to the bottom, in thumb reach (the tab bar is hidden here). */}
      <footer className="sticky bottom-0 z-20 -mx-4 flex items-center gap-2 border-t bg-background/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:justify-between lg:bg-transparent lg:px-0 lg:pt-6 lg:pb-0 lg:backdrop-blur-none">
        {index > 0 && (
          <Link
            href={`/read/${content.slug}?s=${index}${pathQuery}` as Route}
            aria-label="بخش قبل"
            className={buttonVariants({
              variant: "secondary",
              size: "icon",
              className: "size-12 lg:h-11 lg:w-auto lg:px-4",
            })}
          >
            <ArrowRight />
            <span className="hidden lg:inline">بخش قبل</span>
          </Link>
        )}
        <form
          className="flex-1 lg:flex-none"
          action={readSectionAction.bind(null, {
            contentId: content.id,
            sectionId: section.id,
            slug: content.slug,
            next: isLast ? null : index + 2,
            path: track?.slug,
          })}
        >
          <SubmitButton size="lg" className="w-full">
            {isLast ? (
              <>
                پایان و ثبت مطالعه <CircleCheck />
              </>
            ) : (
              <>
                بخش بعد <ArrowLeft />
              </>
            )}
          </SubmitButton>
        </form>
      </footer>
    </article>
  );
}
