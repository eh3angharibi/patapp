import { BookOpenText, CircleCheck, Clock3, Newspaper } from "lucide-react";
import Link from "next/link";
import { BookCover } from "@/components/learn/book-cover";
import { ProgressRing } from "@/components/ui/progress-ring";
import { KIND_LABEL, LEVEL_LABEL, type ContentKind, type ContentLevel } from "@/lib/labels";
import { toPersianDigits } from "@/lib/persian";
import { mediaUrl } from "@/lib/media";
import { TONES, TONE_NAMES } from "@/lib/tones";
import { cn } from "@/lib/utils";

export type ContentRowData = {
  slug: string;
  kind: ContentKind;
  title: string;
  author: string | null;
  excerpt: string;
  level: ContentLevel;
  readMinutes: number;
  sectionsTotal: number;
  sectionsDone: number;
  completedAt: Date | null;
  coverMediaId: string | null;
};

/** Stable cover tone per title, so a book always looks the same. */
export function coverTone(title: string) {
  const sum = [...title].reduce((a, ch) => a + ch.charCodeAt(0), 0);
  return TONE_NAMES[sum % TONE_NAMES.length]!;
}

export function ContentThumb({
  kind,
  title,
  author,
  coverId,
  className,
}: {
  kind: ContentKind;
  title: string;
  author: string | null;
  /** Uploaded cover; without one, a typographic cover in the title's tone. */
  coverId?: string | null;
  className?: string;
}) {
  if (coverId) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- served by our auth-checked route
      <img
        src={mediaUrl(coverId)}
        alt=""
        loading="lazy"
        decoding="async"
        className={cn(
          "aspect-[3/4] w-14 shrink-0 rounded-md bg-surface-sunken object-cover shadow-cover",
          className,
        )}
      />
    );
  }
  return (
    <BookCover
      kind={kind}
      title={title}
      author={author}
      tone={coverTone(title)}
      className={cn("w-14", className)}
    />
  );
}

function progressOf(item: ContentRowData) {
  if (item.completedAt) return 100;
  return item.sectionsTotal ? (item.sectionsDone / item.sectionsTotal) * 100 : 0;
}

/** Status line under a title: done, part-read, or the reading time. */
function Meta({ item, className }: { item: ContentRowData; className?: string }) {
  const started = item.sectionsDone > 0 && !item.completedAt;
  return (
    <p className={cn("flex items-center gap-1 text-xs text-muted-foreground", className)}>
      {item.completedAt ? (
        <span className="flex items-center gap-1 font-bold text-success">
          <CircleCheck className="size-3.5" /> خوانده شد
        </span>
      ) : started ? (
        <span className="font-bold text-highlight">
          {toPersianDigits(item.sectionsDone)} از {toPersianDigits(item.sectionsTotal)} بخش
        </span>
      ) : (
        <>
          <Clock3 className="size-3.5" /> {toPersianDigits(item.readMinutes)} دقیقه
        </>
      )}
    </p>
  );
}

/** A thin bar along the bottom of a cover, shown once reading has started. */
function CoverProgress({ value }: { value: number }) {
  if (value <= 0) return null;
  return (
    <span className="absolute inset-x-4 bottom-3 h-1 overflow-hidden rounded-full bg-black/30">
      <span
        className={cn("block h-full rounded-full", value >= 100 ? "bg-sage-300" : "bg-brass-300")}
        style={{ width: `${value}%` }}
      />
    </span>
  );
}

/** Cover-first tile for shelves and grids (home, library, saved). */
export function ContentTile({ item, className }: { item: ContentRowData; className?: string }) {
  return (
    <Link href={`/read/${item.slug}`} className={cn("group block pressable space-y-2", className)}>
      <span className="relative block">
        <ContentThumb
          kind={item.kind}
          title={item.title}
          author={item.author}
          coverId={item.coverMediaId}
          className="w-full rounded-[1.5rem]"
        />
        <CoverProgress value={progressOf(item)} />
      </span>
      <span className="block space-y-0.5 px-0.5">
        <span className="line-clamp-2 text-sm leading-6 font-bold">{item.title}</span>
        <span className="block truncate text-xs text-muted-foreground">
          {item.author ?? `${KIND_LABEL[item.kind]} · ${LEVEL_LABEL[item.level]}`}
        </span>
        <Meta item={item} className="pt-0.5" />
      </span>
    </Link>
  );
}

/** A content as a compact list row. */
export function ContentRow({ item, href }: { item: ContentRowData; href?: string }) {
  return (
    <Link
      href={(href ?? `/read/${item.slug}`) as `/read/${string}`}
      className="flex pressable items-center gap-4 rounded-2xl bg-surface p-3 shadow-soft"
    >
      <ContentThumb
        kind={item.kind}
        title={item.title}
        author={item.author}
        coverId={item.coverMediaId}
      />
      <div className="min-w-0 flex-1 space-y-1">
        <p className="text-xs text-muted-foreground">
          {KIND_LABEL[item.kind]} · {LEVEL_LABEL[item.level]}
        </p>
        <h3 className="leading-snug font-black">{item.title}</h3>
        {item.author && <p className="truncate text-sm text-muted-foreground">{item.author}</p>}
        <Meta item={item} />
      </div>
    </Link>
  );
}

/**
 * A content as a circle, no card (story-style): the cover, or a tone disc
 * with a book/article icon, inside a progress ring; the title underneath.
 */
export function ContentBubble({ item }: { item: ContentRowData }) {
  const value = progressOf(item);
  const Icon = item.kind === "book_summary" ? BookOpenText : Newspaper;
  return (
    <Link
      href={`/read/${item.slug}`}
      className="flex pressable flex-col items-center gap-2 text-center"
    >
      <ProgressRing
        value={value}
        size={84}
        stroke={3}
        label={`پیشرفت ${item.title}`}
        barClassName={item.completedAt ? "stroke-success" : "stroke-highlight"}
      >
        {item.coverMediaId ? (
          // eslint-disable-next-line @next/next/no-img-element -- served by our auth-checked route
          <img
            src={mediaUrl(item.coverMediaId)}
            alt=""
            loading="lazy"
            decoding="async"
            className="size-[4.25rem] rounded-full bg-surface-sunken object-cover"
          />
        ) : (
          <span
            aria-hidden
            className={cn(
              "grid size-[4.25rem] place-items-center rounded-full",
              TONES[coverTone(item.title)].hero,
            )}
          >
            <Icon className="size-7" />
          </span>
        )}
      </ProgressRing>
      <span className="space-y-0.5">
        <span className="line-clamp-2 block text-xs leading-5 font-bold">{item.title}</span>
        <Meta item={item} className="justify-center text-[0.7rem]" />
      </span>
    </Link>
  );
}
