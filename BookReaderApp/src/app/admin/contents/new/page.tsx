import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/admin-shell";
import { BackLink } from "@/components/ui/back-link";
import { Card } from "@/components/ui/card";
import { createContentAction } from "../actions";
import { ContentForm } from "../content-form";

export const metadata: Metadata = { title: "محتوای تازه" };

export default function NewContentPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <BackLink href="/admin/contents" label="محتوا" />
      <PageHeader
        title="محتوای تازه"
        description="پس از ساخت، متن را در بخش‌ها می‌نویسید و سپس منتشر می‌کنید."
      />
      <Card className="p-4 sm:p-6">
        <ContentForm action={createContentAction} submitLabel="ساخت و ادامه" />
      </Card>
    </div>
  );
}
