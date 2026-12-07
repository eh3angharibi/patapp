import { ArrowLeft, Bookmark, BookOpenText, Clock3, Library, Newspaper } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { BookCover } from "@/components/learn/book-cover";
import { StatTile } from "@/components/learn/stat-tile";
import { TrackCard } from "@/components/learn/track-card";
import { WeekChart } from "@/components/learn/week-chart";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { env } from "@/env";
import { addDays, tehranDay } from "@/lib/time";
import { TONE_NAMES } from "@/lib/tones";

export const metadata: Metadata = { title: "سیستم طراحی" };

const ROLES = [
  { name: "navy", fa: "سرمه‌ای", use: "برند، اقدام اصلی، پیوندها، وضعیت انتخاب‌شده" },
  { name: "brass", fa: "برنجی", use: "تأکید: گام بعدی، روزهای پیاپی، دستاورد" },
  { name: "sage", fa: "سبز مریمی", use: "تکمیل‌شده، پاسخ درست" },
  { name: "brick", fa: "آجری", use: "خطا، حذف، هشدار" },
  { name: "stone", fa: "سنگی", use: "زمینه و سطوح در حالت روشن" },
  { name: "slate", fa: "تخته‌سنگی", use: "متن کمکی؛ زمینه در حالت تاریک" },
] as const;
const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900] as const;

function Section({
  id,
  title,
  intro,
  children,
}: {
  id: string;
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20 space-y-4">
      <div className="space-y-1">
        <h2 className="text-xl font-black">{title}</h2>
        {intro && <p className="max-w-2xl text-sm text-muted-foreground">{intro}</p>}
      </div>
      {children}
    </section>
  );
}

function Scale({ name }: { name: string }) {
  return (
    <div className="grid grid-cols-10 overflow-hidden rounded-lg border" dir="ltr">
      {STEPS.map((s) => (
        <div
          key={s}
          className="h-10"
          style={{ background: `var(--color-${name}-${s})` }}
          title={`${name}-${s}`}
        />
      ))}
    </div>
  );
}

export default function DesignSystemPage() {
  // A design reference for the team; not shipped to learners.
  if (env.NODE_ENV === "production") notFound();
  const today = tehranDay(new Date());
  const week = [8, 14, 0, 22, 11, 30, 18].map((m, i) => ({
    day: addDays(today, i - 6),
    seconds: m * 60,
  }));

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b bg-surface/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Logo />
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-14 px-4 py-10">
        <div className="space-y-3">
          <h1 className="text-display">سیستم طراحی «راه»</h1>
          <p className="max-w-2xl text-muted-foreground">
            برای مدیران امروز و فردا: آرام، دقیق و قابل‌اعتماد. کاغذ و جوهر به‌عنوان پایه، یک رنگ
            برند (سرمه‌ای) و رنگ فقط جایی که معنا دارد. پیشرفت با گزارش و مسیر نشان داده می‌شود، نه
            با جلوه‌های بازی‌گونه.
          </p>
        </div>

        <Section
          id="color"
          title="رنگ‌ها و نقش‌ها"
          intro="از نقش استفاده کن، نه از رنگ. اشباع رنگ‌ها عمداً پایین است."
        >
          <div className="space-y-3">
            {ROLES.map((r) => (
              <div key={r.name} className="grid items-center gap-3 sm:grid-cols-[13rem_1fr]">
                <div>
                  <p className="font-bold">
                    {r.fa} <span className="font-mono text-xs text-muted-foreground">{r.name}</span>
                  </p>
                  <p className="text-sm text-muted-foreground">{r.use}</p>
                </div>
                <Scale name={r.name} />
              </div>
            ))}
          </div>
          <Card className="space-y-3 p-5">
            <p className="text-sm font-bold">رنگ مسیرها</p>
            <p className="text-sm text-muted-foreground">
              فقط برای تمایز دسته‌بندی‌ها و سبک‌ها، روی آیکن و جلد؛ متن همیشه خنثی می‌ماند.
            </p>
            <div className="flex flex-wrap gap-3">
              {TONE_NAMES.map((t) => (
                <BookCover key={t} title={`جلد ${t}`} author="نویسنده" tone={t} className="w-20" />
              ))}
            </div>
          </Card>
        </Section>

        <Section
          id="type"
          title="تایپوگرافی"
          intro="وزیرمتن متغیر با وزن‌های میانه؛ تیترها محکم، نه فریادزن."
        >
          <Card className="space-y-3 p-6">
            <p className="text-display">تیتر صفحه ۳۰</p>
            <p className="text-xl font-black">تیتر بخش ۲۰</p>
            <p className="font-black">عنوان کارت ۱۶</p>
            <p>متن رابط کاربری ۱۶</p>
            <div className="prose-reader max-w-prose">
              <p>
                متن مطالعه ۱۷ با فاصله خطوط ۲: هر تصمیم مدیریتی، از استخدام یک نفر تا راه‌اندازی یک
                محصول، دیر یا زود در اعداد شرکت دیده می‌شود.
              </p>
              <blockquote>سود نظر است، پول نقد واقعیت.</blockquote>
            </div>
            <p className="text-sm text-muted-foreground">متن کمکی ۱۴</p>
          </Card>
        </Section>

        <Section id="actions" title="دکمه‌ها و نشان‌ها" intro="در هر صفحه یک اقدام اصلی.">
          <Card className="space-y-5 p-6">
            <div className="flex flex-wrap items-center gap-3">
              <Button>
                ادامه مسیر <ArrowLeft />
              </Button>
              <Button variant="secondary">
                <Bookmark /> نشان کن
              </Button>
              <Button variant="soft">ملایم</Button>
              <Button variant="ghost">شفاف</Button>
              <Button variant="link">پیوند</Button>
              <Button variant="danger">حذف</Button>
              <Button disabled>غیرفعال</Button>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="primary">خلاصه کتاب</Badge>
              <Badge>مقاله</Badge>
              <Badge variant="outline">متوسط</Badge>
              <Badge variant="highlight">گام بعدی</Badge>
              <Badge variant="success">خوانده شد</Badge>
              <Badge variant="danger">خطا</Badge>
            </div>
          </Card>
        </Section>

        <Section
          id="report"
          title="گزارش"
          intro="اعداد کلیدی در کاشی‌های آرام؛ نمودار هفتگی با یک رنگ و تأکید بر امروز."
        >
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatTile
              icon={Clock3}
              label="زمان مطالعه"
              value="۳:۲۰"
              unit="ساعت"
              hint="این هفته: ۴۵ دقیقه"
            />
            <StatTile icon={BookOpenText} label="کتاب‌های خوانده‌شده" value="۴" unit="کتاب" />
            <StatTile icon={Newspaper} label="مقاله‌های خوانده‌شده" value="۱۱" unit="مقاله" />
            <StatTile icon={Bookmark} label="نشان‌شده‌ها" value="۶" unit="مورد" />
          </div>
          <Card className="max-w-md p-5">
            <WeekChart week={week} />
          </Card>
        </Section>

        <Section
          id="tracks"
          title="مسیرها"
          intro="هر دسته‌بندی یا سبک مدیریتی یک مسیر مرحله‌به‌مرحله است."
        >
          <div className="grid gap-3 sm:grid-cols-3">
            <TrackCard
              track={{
                id: "1",
                slug: "finance",
                kind: "category",
                title: "مدیریت مالی",
                tagline: "زبان اعداد را بفهمید و با آن تصمیم بگیرید",
                icon: "landmark",
                tone: "navy",
                steps: 5,
                done: 2,
              }}
            />
            <TrackCard
              track={{
                id: "2",
                slug: "situational",
                kind: "style",
                title: "رهبری موقعیتی",
                tagline: "سبک را با آدم و موقعیت تنظیم کنید",
                icon: "gauge",
                tone: "teal",
                steps: 3,
                done: 0,
              }}
            />
            <TrackCard
              track={{
                id: "3",
                slug: "coaching",
                kind: "style",
                title: "مدیریت کوچینگ",
                tagline: "با سؤال، توانمند کنید",
                icon: "messages",
                tone: "wine",
                steps: 2,
                done: 2,
              }}
            />
          </div>
        </Section>

        <Section id="forms" title="فرم و حالت خالی">
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="space-y-4 p-6">
              <div className="space-y-2">
                <Label htmlFor="d-name">نام</Label>
                <Input id="d-name" placeholder="مثلاً سارا محمدی" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="d-err">شماره موبایل</Label>
                <Input id="d-err" defaultValue="0912" aria-invalid dir="ltr" />
                <p className="text-sm font-bold text-danger">شماره موبایل معتبر نیست</p>
              </div>
              <Progress value={40} label="نمونه" />
            </Card>
            <Card>
              <EmptyState
                icon={Library}
                title="هنوز چیزی نیست"
                description="وقتی اولین محتوا منتشر شود، اینجا نمایش داده می‌شود."
              />
            </Card>
          </div>
        </Section>
      </main>
    </div>
  );
}
