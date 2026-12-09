import { LibraryBig } from "lucide-react";
import type { Metadata, Route } from "next";
import Link from "next/link";
import { ContentTile } from "@/components/learn/content-row";
import { PageHeader } from "@/components/shell/app-bar";
import { EmptyState } from "@/components/ui/empty-state";
import { toPersianDigits } from "@/lib/persian";
import { cn } from "@/lib/utils";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { listLibrary } from "@/server/services/learning";

export const metadata: Metadata = { title: "مسیر مدیریت" };

const FILTERS = [
  { key: undefined, label: "همه" },
  { key: "book_summary", label: "خلاصه کتاب" },
  { key: "article", label: "مقاله" },
] as const;

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string }>;
}) {
  const { kind: raw } = await searchParams;
  const kind = raw === "article" || raw === "book_summary" ? raw : undefined;
  const { user } = await requireUser();
  const items = await listLibrary(db, user.id, { kind });

  return (
    <div className="space-y-5">
      <PageHeader
        title="مسیر مدیریت"
        subtitle={items.length ? `${toPersianDigits(items.length)} عنوان` : undefined}
      />

      <nav aria-label="فیلتر نوع" className="-mx-4 no-scrollbar flex gap-2 overflow-x-auto px-4">
        {FILTERS.map((f) => {
          const active = f.key === kind;
          return (
            <Link
              key={f.label}
              href={(f.key ? `/library?kind=${f.key}` : "/library") as Route}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-10 shrink-0 pressable items-center rounded-full px-4 text-sm",
                active
                  ? "bg-primary font-bold text-primary-foreground"
                  : "bg-surface text-muted-foreground shadow-soft hover:text-foreground",
              )}
            >
              {f.label}
            </Link>
          );
        })}
      </nav>

      {items.length === 0 ? (
        <EmptyState
          icon={LibraryBig}
          title="چیزی پیدا نشد"
          description="هنوز محتوایی منتشر نشده است."
        />
      ) : (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {items.map((item) => (
            <li key={item.id}>
              <ContentTile item={item} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
