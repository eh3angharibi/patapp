import { Bookmark } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ContentTile } from "@/components/learn/content-row";
import { BackButton, PageHeader } from "@/components/shell/app-bar";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { toPersianDigits } from "@/lib/persian";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { listLibrary } from "@/server/services/learning";

export const metadata: Metadata = { title: "نشان‌شده‌ها" };

export default async function SavedPage() {
  const { user } = await requireUser();
  const items = await listLibrary(db, user.id, { onlyBookmarked: true });

  return (
    <div className="space-y-5">
      <BackButton href="/profile" label="پروفایل" />
      <PageHeader
        title="نشان‌شده‌ها"
        subtitle={items.length ? `${toPersianDigits(items.length)} عنوان` : undefined}
      />
      {items.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="هنوز چیزی نشان نکرده‌اید"
          description="هنگام خواندن، با دکمه نشان بالای صفحه هر مطلب را برای بعد اینجا نگه دارید."
          action={
            <Link
              href="/library"
              className={buttonVariants({ variant: "secondary", className: "rounded-full" })}
            >
              رفتن به مسیر مدیریت
            </Link>
          }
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
