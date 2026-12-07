import { Library } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "کتابخانه" };

export default function LibraryPage() {
  return (
    <EmptyState
      icon={Library}
      title="کتابخانه به‌زودی"
      description="همه خلاصه‌کتاب‌ها و درس‌ها، با جستجو و دسته‌بندی، اینجا قرار می‌گیرند."
    />
  );
}
