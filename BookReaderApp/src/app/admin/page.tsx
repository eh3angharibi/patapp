import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdmin } from "@/server/auth/session";

export const metadata: Metadata = { title: "پنل مدیریت" };

export default async function AdminPage() {
  const { user } = await requireAdmin();
  return (
    <>
      <SiteHeader user={user} />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>پنل مدیریت</CardTitle>
            <CardDescription>
              مدیریت کتاب‌ها، بخش‌ها و کاربران در فاز ۳ ساخته می‌شود.
            </CardDescription>
          </CardHeader>
        </Card>
      </main>
    </>
  );
}
