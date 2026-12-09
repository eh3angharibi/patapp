import { ArrowDown, ArrowUp, ChevronLeft, Plus, UserStar } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/admin/admin-shell";
import { ActionForm } from "@/components/admin/action-form";
import { StatusBadge } from "@/components/admin/status-badge";
import { TrackTile } from "@/components/learn/track-card";
import { buttonVariants } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { toPersianDigits } from "@/lib/persian";
import { db } from "@/server/db";
import { listTracksAdmin } from "@/server/services/admin/tracks";
import { moveTrackAction } from "./actions";

export const metadata: Metadata = { title: "مسیرها" };

export default async function TracksPage() {
  const all = await listTracksAdmin(db);
  const groups = [
    { title: "سبک‌های مدیریتی", items: all.filter((t) => t.kind === "style") },
    { title: "دسته‌بندی‌ها", items: all.filter((t) => t.kind === "category") },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="مسیرها"
        description="ترتیب این فهرست، ترتیب نمایش در صفحه خانه کاربران است."
        action={
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/role-models" className={buttonVariants({ variant: "secondary" })}>
              <UserStar /> عکس الگوهای مدیریتی
            </Link>
            <Link href="/admin/tracks/new" className={buttonVariants()}>
              <Plus /> مسیر تازه
            </Link>
          </div>
        }
      />
      {groups.map((g) => (
        <section key={g.title} className="space-y-2.5">
          <h2 className="font-black">
            {g.title}{" "}
            <span className="text-sm font-normal text-muted-foreground">
              ({toPersianDigits(g.items.length)})
            </span>
          </h2>
          <ul className="space-y-2">
            {g.items.map((t, i) => (
              <li
                key={t.id}
                className="flex items-center gap-1 rounded-xl border bg-surface p-2 shadow-card"
              >
                <Link
                  href={`/admin/tracks/${t.id}`}
                  className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-lg p-1 hover:bg-surface-sunken"
                >
                  <TrackTile icon={t.icon} tone={t.tone} />
                  <div className="min-w-0 space-y-1">
                    <h3 className="truncate font-black">{t.title}</h3>
                    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <StatusBadge status={t.status} />
                      {toPersianDigits(t.steps)} گام
                    </p>
                  </div>
                  <ChevronLeft className="ms-auto size-5 shrink-0 text-muted-foreground" />
                </Link>
                <div className="flex shrink-0 flex-col sm:flex-row">
                  <ActionForm action={moveTrackAction.bind(null, t.id, "up")}>
                    <SubmitButton
                      variant="ghost"
                      size="icon"
                      aria-label="بالا بردن"
                      disabled={i === 0}
                    >
                      <ArrowUp />
                    </SubmitButton>
                  </ActionForm>
                  <ActionForm action={moveTrackAction.bind(null, t.id, "down")}>
                    <SubmitButton
                      variant="ghost"
                      size="icon"
                      aria-label="پایین بردن"
                      disabled={i === g.items.length - 1}
                    >
                      <ArrowDown />
                    </SubmitButton>
                  </ActionForm>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
