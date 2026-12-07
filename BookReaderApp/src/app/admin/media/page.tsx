import { FileAudio, ImageOff, Trash2 } from "lucide-react";
import type { Metadata, Route } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/admin/admin-shell";
import { ActionForm } from "@/components/admin/action-form";
import { Badge } from "@/components/ui/badge";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { EmptyState } from "@/components/ui/empty-state";
import { MEDIA_KIND_LABEL, formatBytes, formatClock, mediaUrl } from "@/lib/media";
import { toPersianDigits } from "@/lib/persian";
import { persianDate } from "@/lib/time";
import { cn } from "@/lib/utils";
import { db } from "@/server/db";
import { listMedia, mediaUsage } from "@/server/services/admin/media";
import { deleteMediaAction } from "./actions";

export const metadata: Metadata = { title: "رسانه" };

type SP = { kind?: string; unused?: string };

const FILTERS = [
  { label: "همه", params: {} },
  { label: "تصویر", params: { kind: "image" } },
  { label: "صوت", params: { kind: "audio" } },
  { label: "بی‌استفاده", params: { unused: "1" } },
] as const;

export default async function MediaPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const kind = sp.kind === "image" || sp.kind === "audio" ? sp.kind : undefined;
  const unused = sp.unused === "1";
  const items = await listMedia(db, { kind, unused });
  const usage = await mediaUsage(
    db,
    items.filter((m) => m.uses > 0).map((m) => m.id),
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="رسانه"
        description="تصویرها و فایل‌های صوتی بارگذاری‌شده. بارگذاری از فرم محتوا و ویرایش بخش انجام می‌شود."
      />

      <nav
        aria-label="فیلتر"
        className="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4"
      >
        {FILTERS.map((f) => {
          const p = f.params as Record<string, string>;
          const active = (p.kind ?? undefined) === kind && (p.unused === "1") === unused;
          const qs = new URLSearchParams(p).toString();
          return (
            <Link
              key={f.label}
              href={`/admin/media${qs ? `?${qs}` : ""}` as Route}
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
          icon={ImageOff}
          title={unused ? "فایل بی‌استفاده‌ای نیست" : "هنوز فایلی بارگذاری نشده"}
          description="از فرم مشخصات محتوا (جلد) یا صفحه ویرایش بخش (تصویر و صوت) فایل بارگذاری کنید."
        />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((m) => {
            const usedIn = usage.get(m.id) ?? [];
            return (
              <li key={m.id} className="flex gap-3 rounded-xl border bg-surface p-3 shadow-card">
                {m.kind === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element -- served by our auth-checked route
                  <img
                    src={mediaUrl(m.id)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="aspect-[3/4] w-16 shrink-0 rounded-md border bg-surface-sunken object-cover"
                  />
                ) : (
                  <span className="grid aspect-[3/4] w-16 shrink-0 place-items-center rounded-md border bg-surface-sunken text-muted-foreground">
                    <FileAudio className="size-6" aria-hidden />
                  </span>
                )}
                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="truncate text-sm font-bold" dir="auto">
                    {m.originalName ?? "بی‌نام"}
                  </p>
                  <p className="flex flex-wrap gap-x-2 text-xs text-muted-foreground">
                    <span>{MEDIA_KIND_LABEL[m.kind]}</span>
                    <span>{formatBytes(m.sizeBytes)}</span>
                    {m.width && m.height && (
                      <span dir="ltr">{toPersianDigits(`${m.width}×${m.height}`)}</span>
                    )}
                    {m.durationSec != null && <span>{formatClock(m.durationSec)}</span>}
                    <span>{persianDate(m.createdAt)}</span>
                  </p>
                  {m.kind === "audio" && (
                    <audio controls preload="none" src={mediaUrl(m.id)} className="h-10 w-full" />
                  )}
                  {usedIn.length > 0 ? (
                    <p className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="text-muted-foreground">در:</span>
                      {usedIn.map((c) => (
                        <Link
                          key={c.id}
                          href={`/admin/contents/${c.id}`}
                          className="inline-flex min-h-11 items-center font-bold text-primary underline-offset-4 hover:underline"
                        >
                          {c.title}
                        </Link>
                      ))}
                    </p>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="highlight">بی‌استفاده</Badge>
                      <ActionForm action={deleteMediaAction.bind(null, m.id)}>
                        <ConfirmSubmit
                          message={`«${m.originalName ?? "این فایل"}» برای همیشه حذف شود؟`}
                          variant="ghost"
                          className="text-danger"
                        >
                          <Trash2 /> حذف
                        </ConfirmSubmit>
                      </ActionForm>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
