import { Flame, ShieldCheck, Zap } from "lucide-react";
import type { Metadata } from "next";
import { SignOutButton } from "@/components/layout/sign-out-button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { toPersianDigits } from "@/lib/persian";
import { sampleStats } from "@/lib/sample-path";
import { requireUser } from "@/server/auth/session";

export const metadata: Metadata = { title: "پروفایل" };

export default async function ProfilePage() {
  const { user } = await requireUser();
  return (
    <div className="mx-auto max-w-lg space-y-6">
      <Card className="flex items-center gap-4 p-5">
        <Avatar name={user.name} className="size-16 text-2xl" />
        <div className="min-w-0 space-y-1">
          <h1 className="truncate text-xl font-black">{user.name}</h1>
          <p className="text-sm text-muted-foreground" dir="ltr">
            {toPersianDigits(user.phoneNumber ?? "")}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {user.role === "admin" && (
              <Badge variant="insight">
                <ShieldCheck /> مدیر سامانه
              </Badge>
            )}
            {!user.phoneNumberVerified && <Badge variant="xp">شماره تأییدنشده</Badge>}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Card className="flex items-center gap-3 p-4">
          <Flame className="size-8 fill-streak-400 text-streak-600" />
          <div>
            <p className="text-xl font-black">{toPersianDigits(sampleStats.streakDays)}</p>
            <p className="text-xs font-bold text-muted-foreground">روز پیاپی</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <Zap className="size-8 fill-xp-400 text-xp-600" />
          <div>
            <p className="text-xl font-black">{toPersianDigits(sampleStats.xp)}</p>
            <p className="text-xs font-bold text-muted-foreground">امتیاز کل</p>
          </div>
        </Card>
      </div>

      <Card className="space-y-2 p-3">
        <ThemeToggle withLabel />
        <SignOutButton />
      </Card>
    </div>
  );
}
