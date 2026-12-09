import { ArrowDown, ArrowUp, ExternalLink, Plus, Save, Trash2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { PageHeader } from "@/components/admin/admin-shell";
import { ActionForm } from "@/components/admin/action-form";
import { StatusBadge } from "@/components/admin/status-badge";
import { BackLink } from "@/components/ui/back-link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";
import { KIND_LABEL, TRACK_KIND_LABEL } from "@/lib/labels";
import { toPersianDigits } from "@/lib/persian";
import { db } from "@/server/db";
import { getMediaPreviews } from "@/server/services/admin/media";
import { getTrackForEdit } from "@/server/services/admin/tracks";
import {
  addStepAction,
  deleteTrackAction,
  moveStepAction,
  removeStepAction,
  setTrackStatusAction,
  updateStepNoteAction,
  updateTrackAction,
} from "../actions";
import { TrackForm } from "../track-form";

type Props = { params: Promise<{ id: string }> };

const UUID_RE = /^[0-9a-f-]{36}$/i;

async function load(id: string) {
  return UUID_RE.test(id) ? getTrackForEdit(db, id) : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load((await params).id);
  return { title: data?.track.title ?? "مسیر" };
}

function Panel({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Card className="space-y-4 p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-black">{title}</h2>
        {action}
      </div>
      {children}
    </Card>
  );
}

export default async function EditTrackPage({ params }: Props) {
  const { id } = await params;
  const data = await load(id);
  if (!data) notFound();
  const { track, steps, available } = data;
  const published = track.status === "published";
  const previews = await getMediaPreviews(db, [track.coverMediaId]);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <BackLink href="/admin/tracks" label="مسیرها" />
      <PageHeader title={track.title} description={TRACK_KIND_LABEL[track.kind]} />

      {/* Status */}
      <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-2 text-sm">
          <StatusBadge status={track.status} />
          <span className="text-muted-foreground">
            {published
              ? "در صفحه خانه کاربران نمایش داده می‌شود."
              : "فقط مدیران می‌بینند؛ پس از افزودن گام‌ها منتشر کنید."}
          </span>
        </div>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          {published && (
            <Link
              href={`/paths/${track.slug}`}
              target="_blank"
              className={buttonVariants({ variant: "secondary", className: "flex-1 sm:flex-none" })}
            >
              <ExternalLink /> مشاهده
            </Link>
          )}
          <ActionForm
            action={setTrackStatusAction.bind(null, track.id, published ? "draft" : "published")}
          >
            <SubmitButton
              variant={published ? "secondary" : "primary"}
              className="flex-1 sm:flex-none"
            >
              {published ? "خارج کردن از انتشار" : "انتشار"}
            </SubmitButton>
          </ActionForm>
        </div>
      </Card>

      {/* Steps */}
      <Panel title={`گام‌ها (${toPersianDigits(steps.length)})`}>
        {steps.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            هنوز گامی ندارد. از پایین همین بخش، اولین مقاله یا خلاصه کتاب را اضافه کنید.
          </p>
        ) : (
          <ol className="divide-y rounded-lg border">
            {steps.map((s, i) => (
              <li key={s.id} className="space-y-2 p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary-soft figures text-sm font-bold text-primary-soft-foreground">
                    {toPersianDigits(i + 1)}
                  </span>
                  <Link
                    href={`/admin/contents/${s.contentId}`}
                    className="flex min-h-11 min-w-40 flex-1 flex-col justify-center rounded-md px-1 hover:bg-surface-sunken"
                  >
                    <span className="truncate font-bold">{s.title}</span>
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      {KIND_LABEL[s.kind]}
                      {s.status === "draft" && (
                        <Badge variant="highlight">پیش‌نویس؛ به کاربران نمایش داده نمی‌شود</Badge>
                      )}
                    </span>
                  </Link>
                  <div className="ms-auto flex shrink-0 items-center">
                    <ActionForm action={moveStepAction.bind(null, track.id, s.id, "up")}>
                      <SubmitButton
                        variant="ghost"
                        size="icon"
                        aria-label="بالا بردن"
                        disabled={i === 0}
                      >
                        <ArrowUp />
                      </SubmitButton>
                    </ActionForm>
                    <ActionForm action={moveStepAction.bind(null, track.id, s.id, "down")}>
                      <SubmitButton
                        variant="ghost"
                        size="icon"
                        aria-label="پایین بردن"
                        disabled={i === steps.length - 1}
                      >
                        <ArrowDown />
                      </SubmitButton>
                    </ActionForm>
                    <ActionForm action={removeStepAction.bind(null, track.id, s.id)}>
                      <ConfirmSubmit
                        message={`«${s.title}» از این مسیر برداشته شود؟ خود محتوا حذف نمی‌شود.`}
                        variant="ghost"
                        size="icon"
                        aria-label="برداشتن از مسیر"
                        className="text-danger"
                      >
                        <Trash2 />
                      </ConfirmSubmit>
                    </ActionForm>
                  </div>
                </div>
                <ActionForm
                  action={updateStepNoteAction.bind(null, track.id, s.id)}
                  className="flex flex-wrap"
                >
                  <div className="flex flex-1 gap-2 ps-10">
                    <Input
                      name="note"
                      defaultValue={s.note ?? ""}
                      placeholder="یادداشت گام (اختیاری)؛ چرا این گام؟"
                      aria-label={`یادداشت گام ${toPersianDigits(i + 1)}`}
                      className="min-w-0 flex-1"
                    />
                    <SubmitButton variant="secondary" size="icon" aria-label="ذخیره یادداشت">
                      <Save />
                    </SubmitButton>
                  </div>
                </ActionForm>
              </li>
            ))}
          </ol>
        )}

        <div className="space-y-3 rounded-lg bg-surface-sunken p-3">
          <h3 className="text-sm font-bold">افزودن گام</h3>
          {available.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              همه محتواها در این مسیر هستند.{" "}
              <Link href="/admin/contents/new" className="font-bold text-primary underline">
                محتوای تازه بسازید
              </Link>
              .
            </p>
          ) : (
            <ActionForm action={addStepAction.bind(null, track.id)}>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Select
                  name="contentId"
                  aria-label="محتوا"
                  required
                  defaultValue=""
                  className="sm:flex-1"
                >
                  <option value="" disabled>
                    یک محتوا انتخاب کنید…
                  </option>
                  {(["article", "book_summary"] as const).map((kind) => (
                    <optgroup key={kind} label={KIND_LABEL[kind]}>
                      {available
                        .filter((c) => c.kind === kind)
                        .map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.title}
                            {c.status === "draft" ? " (پیش‌نویس)" : ""}
                          </option>
                        ))}
                    </optgroup>
                  ))}
                </Select>
                <Input
                  name="note"
                  placeholder="یادداشت (اختیاری)"
                  aria-label="یادداشت گام"
                  className="sm:flex-1"
                />
                <SubmitButton>
                  <Plus /> افزودن
                </SubmitButton>
              </div>
            </ActionForm>
          )}
        </div>
      </Panel>

      {/* Details */}
      <Panel title="مشخصات">
        <TrackForm
          action={updateTrackAction.bind(null, track.id)}
          submitLabel="ذخیره مشخصات"
          defaults={{
            kind: track.kind,
            title: track.title,
            slug: track.slug,
            tagline: track.tagline,
            description: track.description,
            icon: track.icon,
            tone: track.tone,
            cover: (track.coverMediaId && previews.get(track.coverMediaId)) || null,
          }}
        />
      </Panel>

      {/* Danger zone */}
      <Card className="space-y-3 border-danger/30 p-4 sm:p-6">
        <h2 className="font-black text-danger">حذف مسیر</h2>
        <p className="text-sm text-muted-foreground">
          مسیر و گام‌هایش حذف می‌شود؛ محتواها و سابقه مطالعه کاربران سر جایشان می‌مانند.
        </p>
        <ActionForm action={deleteTrackAction.bind(null, track.id)}>
          <ConfirmSubmit
            message={`مسیر «${track.title}» حذف شود؟ این کار برگشت‌پذیر نیست.`}
            variant="danger"
            className="w-full sm:w-auto"
          >
            <Trash2 /> حذف مسیر
          </ConfirmSubmit>
        </ActionForm>
      </Card>
    </div>
  );
}
