import { Bookmark } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "نشان‌شده‌ها" };

export default function SavedPage() {
  return (
    <EmptyState
      icon={Bookmark}
      title="هنوز چیزی نشان نکرده‌ای"
      description="نکته‌هایی که در درس‌ها نشان می‌کنی، اینجا جمع می‌شوند تا بعداً مرورشان کنی."
    />
  );
}
