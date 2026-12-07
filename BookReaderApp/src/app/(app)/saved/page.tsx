import { Bookmark } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ContentRow } from "@/components/learn/content-row";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { listLibrary } from "@/server/services/learning";

export const metadata: Metadata = { title: "نشان‌شده‌ها" };

export default async function SavedPage() {
  const { user } = await requireUser();
  const items = await listLibrary(db, user.id, { onlyBookmarked: true });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-1">
        <h1 className="text-display">نشان‌شده‌ها</h1>
        <p className="text-muted-foreground">مطالبی که برای مرور یا مطالعه بعدی نگه داشته‌اید.</p>
      </header>
      {items.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="هنوز چیزی نشان نکرده‌اید"
          description="در صفحه هر مقاله یا خلاصه کتاب، با دکمه «نشان کن» آن را اینجا نگه دارید."
          action={
            <Link href="/library" className={buttonVariants({ variant: "secondary" })}>
              رفتن به کتابخانه
            </Link>
          }
        />
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id}>
              <ContentRow item={item} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
