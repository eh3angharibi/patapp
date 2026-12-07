import { CircleCheck, Clock3, Newspaper } from "lucide-react";
import Link from "next/link";
import { BookCover } from "@/components/learn/book-cover";
import { Badge } from "@/components/ui/badge";
import { KIND_LABEL, LEVEL_LABEL, type ContentKind, type ContentLevel } from "@/lib/labels";
import { toPersianDigits } from "@/lib/persian";
import { mediaUrl } from "@/lib/media";
import { TONE_NAMES } from "@/lib/tones";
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
  /** Uploaded cover; without one, books get a typographic cover and articles an icon. */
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
          "aspect-[3/4] w-14 shrink-0 rounded-md bg-surface-sunken object-cover shadow-card",
          className,
        )}
      />
    );
  }
  return kind === "book_summary" ? (
    <BookCover
      title={title}
      author={author}
      tone={coverTone(title)}
      className={cn("w-14", className)}
    />
  ) : (
    <span
      aria-hidden
      className={cn(
        "grid aspect-[3/4] w-14 shrink-0 place-items-center rounded-md border bg-surface-sunken text-muted-foreground",
        className,
      )}
    >
      <Newspaper className="size-5" />
    </span>
  );
}

/** A content in lists (library, saved). */
export function ContentRow({ item, href }: { item: ContentRowData; href?: string }) {
  const started = item.sectionsDone > 0 && !item.completedAt;
  return (
    <Link
      href={(href ?? `/read/${item.slug}`) as `/read/${string}`}
      className="flex gap-4 rounded-xl border bg-surface p-3 shadow-card transition-colors hover:border-border-strong"
    >
      <ContentThumb
        kind={item.kind}
        title={item.title}
        author={item.author}
        coverId={item.coverMediaId}
      />
      <div className="min-w-0 flex-1 space-y-1.5 py-0.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant={item.kind === "book_summary" ? "primary" : "neutral"}>
            {KIND_LABEL[item.kind]}
          </Badge>
          <Badge variant="outline">{LEVEL_LABEL[item.level]}</Badge>
        </div>
        <h3 className="leading-snug font-black">{item.title}</h3>
        {item.author && <p className="text-sm text-muted-foreground">{item.author}</p>}
        <p className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock3 className="size-3.5" /> {toPersianDigits(item.readMinutes)} دقیقه
          </span>
          {item.completedAt ? (
            <span className="flex items-center gap-1 font-bold text-success">
              <CircleCheck className="size-3.5" /> خوانده شد
            </span>
          ) : started ? (
            <span className="font-bold text-highlight">
              {toPersianDigits(item.sectionsDone)} از {toPersianDigits(item.sectionsTotal)} بخش
            </span>
          ) : null}
        </p>
      </div>
    </Link>
  );
}
