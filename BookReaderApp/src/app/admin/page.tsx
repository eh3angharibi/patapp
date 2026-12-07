import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { Card } from "@/components/ui/card";
import { requireAdmin } from "@/server/auth/session";

export const metadata: Metadata = { title: "پنل مدیریت" };

export default async function AdminPage() {
  const { user } = await requireAdmin();
  return (
    <>
      <SiteHeader user={user} />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <Card className="space-y-1 p-5">
          <h1 className="text-lg font-black">پنل مدیریت</h1>
          <p className="text-sm text-muted-foreground">
            مدیریت محتوا (مقاله‌ها، خلاصه کتاب‌ها)، مسیرها و کاربران در فاز ۳ ساخته می‌شود.
          </p>
        </Card>
      </main>
    </>
  );
}
