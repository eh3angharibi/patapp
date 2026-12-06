import { CheckCircle2, Headphones, Lock, PlayCircle } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { toPersianDigits } from "@/lib/persian";
import { requireUser } from "@/server/auth/session";

/*
 * Phase 0 design preview with sample data.
 * Phase 2 replaces this page with the real library, read from the database.
 */
const sampleBooks = [
  { title: "مبانی مدیریت", sections: 12, progress: 100, hue: 195, unlocked: true },
  { title: "رهبری تیم", sections: 9, progress: 44, hue: 155, unlocked: true },
  { title: "تصمیم‌گیری راهبردی", sections: 14, progress: 0, hue: 265, unlocked: false },
  { title: "مذاکره و ارتباط", sections: 8, progress: 0, hue: 25, unlocked: false },
];

function BookCover({ title, hue }: { title: string; hue: number }) {
  return (
    <div
      className="relative grid aspect-[3/4] w-20 shrink-0 place-items-center overflow-hidden rounded-md text-2xl font-black text-white shadow-sm"
      style={{
        background: `linear-gradient(160deg, oklch(0.62 0.11 ${hue}), oklch(0.4 0.09 ${hue}))`,
      }}
    >
      <span className="absolute inset-y-0 right-0 w-1.5 bg-black/15" />
      {title.charAt(0)}
    </div>
  );
}

export default async function HomePage() {
  const { user } = await requireUser();
  return (
    <>
      <SiteHeader user={user} />
      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8">
        <Badge variant="accent">پیش‌نمایش طراحی — داده‌ها نمونه‌اند</Badge>

        <section className="space-y-1">
          <h1 className="text-2xl font-bold">سلام {user.name} 👋</h1>
          <p className="text-muted-foreground">امروز از همان‌جایی که ماندید ادامه دهید.</p>
        </section>

        {/* Continue reading */}
        <Card className="flex items-center gap-4 overflow-hidden bg-primary p-4 text-primary-foreground">
          <BookCover title="رهبری تیم" hue={155} />
          <div className="min-w-0 flex-1 space-y-2">
            <p className="text-sm opacity-80">ادامه مطالعه</p>
            <h2 className="truncate text-lg font-bold">رهبری تیم — بخش {toPersianDigits(5)}</h2>
            <div className="flex items-center gap-3 text-sm opacity-90">
              <Headphones className="size-4" />
              <span>
                {toPersianDigits("12:40")} از {toPersianDigits("21:05")}
              </span>
            </div>
          </div>
          <Button variant="accent" size="icon" aria-label="ادامه">
            <PlayCircle />
          </Button>
        </Card>

        {/* Library */}
        <section className="space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="text-lg font-bold">کتاب‌ها</h2>
            <span className="text-sm text-muted-foreground">
              {toPersianDigits(sampleBooks.length)} کتاب
            </span>
          </div>

          <ul className="grid gap-3 sm:grid-cols-2">
            {sampleBooks.map((book, i) => (
              <li key={book.title}>
                <Card
                  className={`flex gap-4 p-4 transition-shadow ${
                    book.unlocked ? "hover:shadow-md" : "opacity-70"
                  }`}
                >
                  <BookCover title={book.title} hue={book.hue} />
                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">کتاب {toPersianDigits(i + 1)}</p>
                      <h3 className="truncate font-bold">{book.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {toPersianDigits(book.sections)} بخش
                      </p>
                    </div>
                    {book.unlocked ? (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          {book.progress === 100 ? (
                            <Badge variant="success">
                              <CheckCircle2 /> تکمیل شد
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground">پیشرفت</span>
                          )}
                          <span className="font-medium">٪{toPersianDigits(book.progress)}</span>
                        </div>
                        <Progress value={book.progress} label={`پیشرفت ${book.title}`} />
                      </div>
                    ) : (
                      <Badge variant="muted" className="self-start">
                        <Lock /> پس از تکمیل کتاب قبلی
                      </Badge>
                    )}
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        </section>

        {/* Component sampler */}
        <section className="space-y-3 rounded-lg border border-dashed p-4">
          <h2 className="text-sm font-bold text-muted-foreground">اجزای پایه</h2>
          <div className="flex flex-wrap gap-2">
            <Button>اصلی</Button>
            <Button variant="accent">تأکیدی</Button>
            <Button variant="soft">ملایم</Button>
            <Button variant="outline">خط‌دار</Button>
            <Button variant="ghost">شفاف</Button>
            <Button variant="destructive">حذف</Button>
          </div>
          <p className="prose-reader max-w-prose">
            مدیریت، هنر انجام کارها به وسیله دیگران است. این متن نمونه برای بررسی خوانایی فونت
            وزیرمتن در اندازه و فاصله خطوط صفحه مطالعه است.
          </p>
        </section>
      </main>
    </>
  );
}
