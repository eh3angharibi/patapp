import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/admin-shell";
import { BackLink } from "@/components/ui/back-link";
import { Card } from "@/components/ui/card";
import { createTrackAction } from "../actions";
import { TrackForm } from "../track-form";

export const metadata: Metadata = { title: "مسیر تازه" };

export default function NewTrackPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <BackLink href="/admin/tracks" label="مسیرها" />
      <PageHeader
        title="مسیر تازه"
        description="یک دسته‌بندی یا سبک مدیریتی؛ پس از ساخت، گام‌ها را اضافه و منتشر کنید."
      />
      <Card className="p-4 sm:p-6">
        <TrackForm action={createTrackAction} submitLabel="ساخت و ادامه" />
      </Card>
    </div>
  );
}
