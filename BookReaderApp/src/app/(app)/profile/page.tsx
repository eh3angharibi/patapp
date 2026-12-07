import { ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { SignOutButton } from "@/components/layout/sign-out-button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { toPersianDigits } from "@/lib/persian";
import { formatDuration } from "@/lib/time";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { getLearnerReport } from "@/server/services/learning";

export const metadata: Metadata = { title: "پروفایل" };

export default async function ProfilePage() {
  const { user } = await requireUser();
  const report = await getLearnerReport(db, user.id);
  const rows = [
    ["زمان کل مطالعه", report.totalSeconds ? formatDuration(report.totalSeconds) : "—"],
    ["روزهای فعال", toPersianDigits(report.activeDays)],
    ["کتاب‌های خوانده‌شده", toPersianDigits(report.booksDone)],
    ["مقاله‌های خوانده‌شده", toPersianDigits(report.articlesDone)],
  ];

  return (
    <div className="mx-auto max-w-lg space-y-5">
      <Card className="flex items-center gap-4 p-5">
        <Avatar name={user.name} className="size-14 text-xl" />
        <div className="min-w-0 space-y-1">
          <h1 className="truncate text-xl font-black">{user.name}</h1>
          <p className="text-sm text-muted-foreground" dir="ltr">
            {toPersianDigits(user.phoneNumber ?? "")}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {user.role === "admin" && (
              <Badge variant="primary">
                <ShieldCheck /> مدیر سامانه
              </Badge>
            )}
            {!user.phoneNumberVerified && <Badge variant="highlight">شماره تأییدنشده</Badge>}
          </div>
        </div>
      </Card>

      <Card className="divide-y">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between px-5 py-3.5 text-sm">
            <span className="text-muted-foreground">{label}</span>
            <span className="figures font-bold">{value}</span>
          </div>
        ))}
      </Card>

      <Card className="space-y-2 p-3">
        <ThemeToggle withLabel />
        <SignOutButton />
      </Card>
    </div>
  );
}
