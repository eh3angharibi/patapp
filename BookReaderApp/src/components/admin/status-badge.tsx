import { Badge } from "@/components/ui/badge";

export function StatusBadge({ status }: { status: "draft" | "published" }) {
  return status === "published" ? (
    <Badge variant="success">منتشرشده</Badge>
  ) : (
    <Badge variant="outline">پیش‌نویس</Badge>
  );
}
