import { Library } from "lucide-react";
import type { Metadata, Route } from "next";
import Link from "next/link";
import { ContentRow } from "@/components/learn/content-row";
import { EmptyState } from "@/components/ui/empty-state";
import { toPersianDigits } from "@/lib/persian";
import { cn } from "@/lib/utils";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { listLibrary } from "@/server/services/learning";

export const metadata: Metadata = { title: "کتابخانه" };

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
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-1">
        <h1 className="text-display">کتابخانه</h1>
        <p className="text-muted-foreground">همه مقاله‌ها و خلاصه کتاب‌ها، تازه‌ترین در ابتدا.</p>
      </header>

      <nav
        aria-label="فیلتر نوع"
        className="flex gap-1 rounded-lg bg-surface-sunken p-0.5 sm:w-fit"
      >
        {FILTERS.map((f) => {
          const active = f.key === kind;
          return (
            <Link
              key={f.label}
              href={(f.key ? `/library?kind=${f.key}` : "/library") as Route}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-11 flex-1 items-center justify-center rounded-md px-4 text-sm transition-colors",
                active
                  ? "bg-surface font-bold text-foreground shadow-card"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {f.label}
            </Link>
          );
        })}
      </nav>

      {items.length === 0 ? (
        <EmptyState
          icon={Library}
          title="چیزی پیدا نشد"
          description="هنوز محتوایی منتشر نشده است."
        />
      ) : (
        <>
          <p className="text-sm text-muted-foreground">{toPersianDigits(items.length)} مورد</p>
          <ul className="space-y-3">
            {items.map((item) => (
              <li key={item.id}>
                <ContentRow item={item} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
