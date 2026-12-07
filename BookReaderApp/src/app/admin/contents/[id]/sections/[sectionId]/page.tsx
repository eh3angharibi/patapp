import type { Metadata, Route } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/admin-shell";
import { BackLink } from "@/components/ui/back-link";
import { toPersianDigits } from "@/lib/persian";
import { db } from "@/server/db";
import { getSectionForEdit } from "@/server/services/admin/contents";
import { getMediaPreviews } from "@/server/services/admin/media";
import { saveSectionAction } from "../../../actions";
import { SectionEditor } from "./section-editor";

export const metadata: Metadata = { title: "ویرایش بخش" };

const UUID_RE = /^[0-9a-f-]{36}$/i;

export default async function SectionPage({
  params,
}: {
  params: Promise<{ id: string; sectionId: string }>;
}) {
  const { id, sectionId } = await params;
  if (!UUID_RE.test(id) || !UUID_RE.test(sectionId)) notFound();
  const section = await getSectionForEdit(db, id, sectionId);
  if (!section) notFound();
  const previews = await getMediaPreviews(db, [section.imageMediaId, section.audioMediaId]);
  const preview = (mediaId: string | null) => (mediaId && previews.get(mediaId)) || null;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <BackLink href={`/admin/contents/${id}` as Route} label={section.contentTitle} />
      <PageHeader title={`بخش ${toPersianDigits(section.position)}`} />
      <SectionEditor
        action={saveSectionAction.bind(null, id, sectionId)}
        title={section.title}
        body={section.body}
        image={{
          media: preview(section.imageMediaId),
          alt: section.imageAlt,
          caption: section.imageCaption,
        }}
        audio={{ media: preview(section.audioMediaId), title: section.audioTitle }}
      />
    </div>
  );
}
