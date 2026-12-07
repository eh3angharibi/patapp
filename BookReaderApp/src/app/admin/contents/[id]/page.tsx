import { ArrowDown, ArrowUp, ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { PageHeader } from "@/components/admin/admin-shell";
import { ActionForm } from "@/components/admin/action-form";
import { StatusBadge } from "@/components/admin/status-badge";
import { BackLink } from "@/components/ui/back-link";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { SubmitButton } from "@/components/ui/submit-button";
import { KIND_LABEL, TRACK_KIND_LABEL } from "@/lib/labels";
import { toPersianDigits } from "@/lib/persian";
import { db } from "@/server/db";
import { getContentForEdit } from "@/server/services/admin/contents";
import { getMediaPreviews } from "@/server/services/admin/media";
import {
  addSectionAction,
  deleteContentAction,
  deleteSectionAction,
  moveSectionAction,
  setContentStatusAction,
  updateContentAction,
} from "../actions";
import { ContentForm } from "../content-form";

type Props = { params: Promise<{ id: string }> };

const UUID_RE = /^[0-9a-f-]{36}$/i;

async function load(id: string) {
  return UUID_RE.test(id) ? getContentForEdit(db, id) : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load((await params).id);
  return { title: data?.content.title ?? "محتوا" };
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

export default async function EditContentPage({ params }: Props) {
  const { id } = await params;
  const data = await load(id);
  if (!data) notFound();
  const { content, sections, inTracks } = data;
  const previews = await getMediaPreviews(db, [content.coverMediaId]);
  const published = content.status === "published";

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <BackLink href="/admin/contents" label="محتوا" />
      <PageHeader title={content.title} description={KIND_LABEL[content.kind]} />

      {/* Status */}
      <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-2 text-sm">
          <StatusBadge status={content.status} />
          <span className="text-muted-foreground">
            {published
              ? "برای همه کاربران قابل مشاهده است."
              : "فقط مدیران می‌بینند؛ برای نمایش به کاربران منتشر کنید."}
          </span>
        </div>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          {published && (
            <Link
              href={`/read/${content.slug}`}
              target="_blank"
              className={buttonVariants({ variant: "secondary", className: "flex-1 sm:flex-none" })}
            >
              <ExternalLink /> مشاهده
            </Link>
          )}
          <ActionForm
            action={setContentStatusAction.bind(
              null,
              content.id,
              published ? "draft" : "published",
            )}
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

      {/* Sections */}
      <Panel
        title={`بخش‌ها (${toPersianDigits(sections.length)})`}
        action={
          <ActionForm action={addSectionAction.bind(null, content.id)}>
            <SubmitButton variant="soft" size="sm" className="h-11">
              <Plus /> بخش تازه
            </SubmitButton>
          </ActionForm>
        }
      >
        <ol className="divide-y rounded-lg border">
          {sections.map((s, i) => (
            <li key={s.id} className="flex flex-wrap items-center gap-2 p-2 ps-3">
              <span className="w-6 shrink-0 figures text-sm text-muted-foreground">
                {toPersianDigits(i + 1)}
              </span>
              <Link
                href={`/admin/contents/${content.id}/sections/${s.id}`}
                className="flex min-h-11 min-w-40 flex-1 flex-col justify-center rounded-md px-1 hover:bg-surface-sunken"
              >
                <span className="truncate font-bold">{s.title}</span>
                <span
                  className={
                    s.words === 0 ? "text-xs text-danger" : "text-xs text-muted-foreground"
                  }
                >
                  {s.words === 0 ? "بدون متن" : `${toPersianDigits(s.words)} واژه`}
                </span>
              </Link>
              <div className="ms-auto flex shrink-0 items-center">
                <ActionForm action={moveSectionAction.bind(null, content.id, s.id, "up")}>
                  <SubmitButton
                    variant="ghost"
                    size="icon"
                    aria-label="بالا بردن"
                    disabled={i === 0}
                  >
                    <ArrowUp />
                  </SubmitButton>
                </ActionForm>
                <ActionForm action={moveSectionAction.bind(null, content.id, s.id, "down")}>
                  <SubmitButton
                    variant="ghost"
                    size="icon"
                    aria-label="پایین بردن"
                    disabled={i === sections.length - 1}
                  >
                    <ArrowDown />
                  </SubmitButton>
                </ActionForm>
                <Link
                  href={`/admin/contents/${content.id}/sections/${s.id}`}
                  aria-label="ویرایش متن"
                  className={buttonVariants({ variant: "ghost", size: "icon" })}
                >
                  <Pencil />
                </Link>
                <ActionForm action={deleteSectionAction.bind(null, content.id, s.id)}>
                  <ConfirmSubmit
                    message={`بخش «${s.title}» حذف شود؟`}
                    variant="ghost"
                    size="icon"
                    aria-label="حذف بخش"
                    className="text-danger"
                    disabled={sections.length <= 1}
                  >
                    <Trash2 />
                  </ConfirmSubmit>
                </ActionForm>
              </div>
            </li>
          ))}
        </ol>
      </Panel>

      {/* Details */}
      <Panel title="مشخصات">
        <ContentForm
          action={updateContentAction.bind(null, content.id)}
          submitLabel="ذخیره مشخصات"
          defaults={{
            kind: content.kind,
            title: content.title,
            slug: content.slug,
            subtitle: content.subtitle,
            author: content.author ?? "",
            excerpt: content.excerpt,
            level: content.level,
            cover: (content.coverMediaId && previews.get(content.coverMediaId)) || null,
          }}
        />
      </Panel>

      {/* Paths */}
      <Panel title="در مسیرها">
        {inTracks.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            در هیچ مسیری نیست. از صفحه مسیرها آن را به یک مسیر اضافه کنید.
          </p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {inTracks.map((t) => (
              <li key={t.id}>
                <Link
                  href={`/admin/tracks/${t.id}`}
                  className="flex h-11 items-center rounded-full border bg-surface px-4 text-sm hover:border-border-strong"
                >
                  {t.title}
                  <span className="ms-1.5 text-xs text-muted-foreground">
                    ({TRACK_KIND_LABEL[t.kind]})
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      {/* Danger zone */}
      <Card className="space-y-3 border-danger/30 p-4 sm:p-6">
        <h2 className="font-black text-danger">حذف محتوا</h2>
        <p className="text-sm text-muted-foreground">
          محتوا، بخش‌ها، گام‌های مسیرها و سابقه مطالعه کاربران برای آن حذف می‌شود و برگشت‌پذیر نیست.
          اگر فقط می‌خواهید پنهان شود، از انتشار خارجش کنید.
        </p>
        <ActionForm action={deleteContentAction.bind(null, content.id)}>
          <ConfirmSubmit
            message={`«${content.title}» برای همیشه حذف شود؟ این کار برگشت‌پذیر نیست.`}
            variant="danger"
            className="w-full sm:w-auto"
          >
            <Trash2 /> حذف برای همیشه
          </ConfirmSubmit>
        </ActionForm>
      </Card>
    </div>
  );
}
