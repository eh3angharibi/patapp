import { ChevronLeft, Plus, Search } from "lucide-react";
import type { Metadata, Route } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/admin/admin-shell";
import { StatusBadge } from "@/components/admin/status-badge";
import { ContentThumb } from "@/components/learn/content-row";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { KIND_LABEL } from "@/lib/labels";
import { toPersianDigits } from "@/lib/persian";
import { cn } from "@/lib/utils";
import { db } from "@/server/db";
import { listContents } from "@/server/services/admin/contents";

export const metadata: Metadata = { title: "محتوا" };

type SP = { q?: string; kind?: string; status?: string };

const FILTERS = [
  { label: "همه", params: {} },
  { label: "پیش‌نویس", params: { status: "draft" } },
  { label: "خلاصه کتاب", params: { kind: "book_summary" } },
  { label: "مقاله", params: { kind: "article" } },
] as const;

export default async function ContentsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const kind = sp.kind === "article" || sp.kind === "book_summary" ? sp.kind : undefined;
  const status = sp.status === "draft" || sp.status === "published" ? sp.status : undefined;
  const q = sp.q?.slice(0, 100);
  const items = await listContents(db, { q, kind, status });

  const href = (params: Record<string, string>) => {
    const s = new URLSearchParams({ ...(q ? { q } : {}), ...params });
    return `/admin/contents${s.size ? `?${s}` : ""}` as Route;
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="محتوا"
        description="مقاله‌ها و خلاصه کتاب‌ها"
        action={
          <Link href="/admin/contents/new" className={buttonVariants()}>
            <Plus /> محتوای تازه
          </Link>
        }
      />

      <form role="search" className="relative">
        <Search className="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="جستجو در عنوان، نویسنده یا نشانی"
          aria-label="جستجو"
          className="ps-10"
        />
        {kind && <input type="hidden" name="kind" value={kind} />}
        {status && <input type="hidden" name="status" value={status} />}
      </form>

      <nav
        aria-label="فیلتر"
        className="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4"
      >
        {FILTERS.map((f) => {
          const p = f.params as Record<string, string>;
          const active = (p.kind ?? undefined) === kind && (p.status ?? undefined) === status;
          return (
            <Link
              key={f.label}
              href={href(p)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-11 shrink-0 items-center rounded-full border px-4 text-sm",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-surface text-muted-foreground",
              )}
            >
              {f.label}
            </Link>
          );
        })}
      </nav>

      {items.length === 0 ? (
        <EmptyState
          icon={Search}
          title="چیزی پیدا نشد"
          description="فیلتر یا جستجو را تغییر دهید."
        />
      ) : (
        <ul className="space-y-2.5">
          {items.map((c) => (
            <li key={c.id}>
              <Link
                href={`/admin/contents/${c.id}`}
                className="flex items-center gap-3 rounded-xl border bg-surface p-3 shadow-card hover:border-border-strong active:bg-surface-sunken"
              >
                <ContentThumb
                  kind={c.kind}
                  title={c.title}
                  author={c.author}
                  coverId={c.coverMediaId}
                  className="w-11"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <StatusBadge status={c.status} />
                    <Badge variant={c.kind === "book_summary" ? "primary" : "neutral"}>
                      {KIND_LABEL[c.kind]}
                    </Badge>
                  </div>
                  <h2 className="truncate font-black">{c.title}</h2>
                  <p className="text-xs text-muted-foreground">
                    {toPersianDigits(c.sections)} بخش · در {toPersianDigits(c.tracks)} مسیر ·{" "}
                    {toPersianDigits(c.completions)} بار خوانده شده
                  </p>
                </div>
                <ChevronLeft className="size-5 shrink-0 text-muted-foreground" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
