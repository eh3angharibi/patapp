import { ArrowLeft, BookOpen, Headphones, Library, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { BookCover } from "@/components/learn/book-cover";
import { FeedbackBar } from "@/components/learn/feedback-bar";
import { DailyGoalCard, StatsCard, WeeklyCard } from "@/components/learn/goal-widgets";
import { PathNode } from "@/components/learn/path-node";
import { StreakPill, XpPill } from "@/components/learn/stat-pill";
import { UnitBanner } from "@/components/learn/unit-banner";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ProgressRing } from "@/components/ui/progress-ring";
import { env } from "@/env";
import { GoalDemo, QuizDemo, TopicsDemo } from "./interactive";

export const metadata: Metadata = { title: "سیستم طراحی" };

const PALETTE = [
  { name: "growth", fa: "سبز رشد", use: "پیشرفت، اقدام اصلی، پاسخ درست، «برو»" },
  { name: "insight", fa: "نیلی بینش", use: "دانش، مطالعه، برند، پیوندها، انتخاب‌شده" },
  { name: "streak", fa: "نارنجی پیوستگی", use: "روزهای پیاپی، انرژی" },
  { name: "xp", fa: "طلایی امتیاز", use: "امتیاز، جایزه، دستاورد" },
  { name: "audio", fa: "آبی شنیدن", use: "پادکست و درس‌های صوتی" },
  { name: "danger", fa: "سرخ هشدار", use: "پاسخ نادرست، حذف، خطا" },
  { name: "plum", fa: "آلویی", use: "فقط به‌عنوان رنگ یک بخش (کتاب)" },
  { name: "sand", fa: "شنی", use: "زمینه و سطوح در حالت روشن" },
  { name: "ink", fa: "جوهری", use: "متن، و زمینه در حالت تاریک" },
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
    <section id={id} className="scroll-mt-20 space-y-5">
      <div className="space-y-1">
        <h2 className="text-2xl font-black">{title}</h2>
        {intro && <p className="max-w-2xl text-muted-foreground">{intro}</p>}
      </div>
      {children}
    </section>
  );
}

function Phone({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-sm rounded-[2.5rem] border-8 border-ink-900 bg-background p-5 shadow-float dark:border-ink-700">
      {children}
    </div>
  );
}

export default function DesignSystemPage() {
  // A design reference for the team; not shipped to learners.
  if (env.NODE_ENV === "production") notFound();

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b-2 bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Logo />
          <div className="flex items-center gap-2">
            <Badge variant="insight">
              <Sparkles /> سیستم طراحی «راه»
            </Badge>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-16 px-4 py-10">
        <div className="space-y-3">
          <h1 className="text-display">سیستم طراحی «راه»</h1>
          <p className="max-w-2xl text-lg text-muted-foreground">
            یادگیری مدیریت به سبک مسیر: درس‌های کوتاه، بازخورد فوری، پیوستگی روزانه. هر رنگ یک معنا
            دارد و هر تعامل حس لمسی دارد؛ دکمه‌ها روی لبه‌ای تیره‌تر می‌نشینند و با لمس پایین
            می‌روند.
          </p>
        </div>

        <Section
          id="color"
          title="رنگ‌ها و معنا"
          intro="از معنا استفاده کن، نه از رنگ. اگر چیزی سبز است، یعنی «پیشرفت» یا «درست»."
        >
          <div className="space-y-3">
            {PALETTE.map((p) => (
              <div key={p.name} className="grid items-center gap-3 sm:grid-cols-[13rem_1fr]">
                <div>
                  <p className="font-black">
                    {p.fa} <span className="font-mono text-xs text-muted-foreground">{p.name}</span>
                  </p>
                  <p className="text-sm text-muted-foreground">{p.use}</p>
                </div>
                <div className="grid grid-cols-10 overflow-hidden rounded-xl border" dir="ltr">
                  {STEPS.map((s) => (
                    <div
                      key={s}
                      className="h-12"
                      style={{ background: `var(--color-${p.name}-${s})` }}
                      title={`${p.name}-${s}`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section
          id="type"
          title="تایپوگرافی"
          intro="وزیرمتن متغیر. تیترها سنگین (۹۰۰)، متن خواندنی با فاصله خطوط ۲."
        >
          <Card className="space-y-4 p-6">
            <p className="text-display">تیتر نمایشی ۳۲</p>
            <p className="text-2xl font-black">تیتر صفحه ۲۴</p>
            <p className="text-xl font-black">تیتر بخش ۲۰</p>
            <p className="text-lg font-bold">عنوان کارت ۱۸</p>
            <p>متن معمولی ۱۶ — رابط کاربری، توضیح‌ها و فرم‌ها.</p>
            <p className="prose-reader max-w-prose">
              متن درس ۱۷ با فاصله خطوط ۲: مدیریت، هنر انجام کارها به وسیله دیگران است. تغییرهای کوچک
              وقتی هر روز تکرار شوند، نتیجه‌های بزرگ می‌سازند.
            </p>
            <p className="text-sm text-muted-foreground">متن کمکی ۱۴</p>
          </Card>
        </Section>

        <Section
          id="buttons"
          title="دکمه‌ها"
          intro="در هر صفحه فقط یک دکمه «اصلی» (سبز). دکمه‌های پررنگ لمسی‌اند؛ روی آن‌ها کلیک کن."
        >
          <Card className="space-y-6 p-6">
            <div className="flex flex-wrap items-center gap-3">
              <Button>ادامه</Button>
              <Button variant="accent">
                <BookOpen /> خواندن خلاصه
              </Button>
              <Button variant="secondary">بعداً</Button>
              <Button variant="danger">حذف</Button>
              <Button variant="soft">ملایم</Button>
              <Button variant="ghost">شفاف</Button>
              <Button variant="link">پیوند</Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="lg">
                شروع درس <ArrowLeft />
              </Button>
              <Button size="md">متوسط</Button>
              <Button size="sm">کوچک</Button>
              <Button size="icon" variant="secondary" aria-label="شنیدن">
                <Headphones />
              </Button>
              <Button disabled>غیرفعال</Button>
            </div>
          </Card>
        </Section>

        <Section
          id="path"
          title="مسیر یادگیری"
          intro="هر کتاب یک «بخش» با رنگ خودش است. ایستگاه‌ها: انجام‌شده (تیک)، فعلی (تپنده با «شروع»)، قفل."
        >
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="space-y-10 p-6">
              <UnitBanner
                index={1}
                title="عادت‌های اتمی"
                subtitle="تغییرهای کوچک، نتیجه‌های بزرگ"
                tone="growth"
              />
              <div className="flex flex-wrap items-end justify-center gap-6 pt-8">
                <PathNode kind="read" state="done" tone="growth" title="قانون یک درصد" />
                <PathNode kind="read" state="current" tone="growth" title="چهار قانون" />
                <PathNode kind="listen" state="locked" tone="growth" title="پادکست" />
                <PathNode kind="reward" state="locked" tone="growth" title="جایزه" />
              </div>
            </Card>
            <Card className="space-y-6 p-6">
              <p className="font-bold">انواع ایستگاه در رنگ بخش‌های مختلف</p>
              <div className="flex flex-wrap justify-center gap-5">
                <PathNode kind="read" state="done" tone="insight" title="مطالعه" />
                <PathNode kind="listen" state="done" tone="audio" title="شنیدن" />
                <PathNode kind="quiz" state="done" tone="streak" title="آزمونک" />
                <PathNode kind="review" state="done" tone="plum" title="مرور" />
                <PathNode kind="reward" state="done" tone="xp" title="جایزه" />
              </div>
              <div className="grid grid-cols-4 gap-3">
                <BookCover title="عادت‌های اتمی" author="جیمز کلیر" tone="growth" />
                <BookCover title="کار عمیق" author="کال نیوپورت" tone="insight" />
                <BookCover title="مدیر یک‌دقیقه‌ای" author="بلانچارد" tone="streak" />
                <BookCover title="هوش هیجانی" author="گلمن" tone="plum" />
              </div>
            </Card>
          </div>
        </Section>

        <Section
          id="motivation"
          title="انگیزه و پیشرفت"
          intro="پیوستگی (نارنجی)، امتیاز (طلایی) و هدف روزانه (سبز) همیشه در دیدند، اما مزاحم نیستند."
        >
          <div className="grid gap-4 md:grid-cols-3">
            <StatsCard streak={12} xp={1340} />
            <DailyGoalCard minutes={9} goal={15} />
            <WeeklyCard />
          </div>
          <Card className="flex flex-wrap items-center gap-6 p-6">
            <StreakPill days={12} activeToday />
            <StreakPill days={12} activeToday={false} />
            <XpPill xp={1340} />
            <ProgressRing value={70} size={56} stroke={6} label="نمونه">
              <span className="text-xs font-black">۷۰٪</span>
            </ProgressRing>
            <div className="min-w-48 flex-1 space-y-2">
              <Progress value={65} label="پیشرفت کتاب" />
              <Progress value={40} barClassName="bg-insight-500" label="مطالعه" />
              <Progress value={85} barClassName="bg-xp-400" label="امتیاز" />
            </div>
          </Card>
        </Section>

        <Section
          id="flows"
          title="جریان‌های کلیدی"
          intro="سه صفحه نمونه: انتخاب علاقه‌ها و هدف روزانه (ورود اول)، و آزمونک با بازخورد فوری."
        >
          <div className="grid gap-8 lg:grid-cols-3">
            <Phone>
              <TopicsDemo />
            </Phone>
            <Phone>
              <GoalDemo />
            </Phone>
            <Phone>
              <QuizDemo />
            </Phone>
          </div>
        </Section>

        <Section id="feedback" title="بازخورد">
          <div className="grid gap-4 md:grid-cols-2">
            <FeedbackBar correct message="آفرین! درست بود." detail="+۱۰ امتیاز" />
            <FeedbackBar correct={false} message="نه کاملاً." detail="پاسخ درست: ساختن سیستم." />
          </div>
        </Section>

        <Section id="misc" title="فرم، نشان و حالت خالی">
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="space-y-4 p-6">
              <div className="space-y-2">
                <Label htmlFor="d-name">نام</Label>
                <Input id="d-name" placeholder="مثلاً سارا محمدی" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="d-err">شماره موبایل</Label>
                <Input id="d-err" defaultValue="0912" aria-invalid dir="ltr" />
                <p className="text-sm font-bold text-danger-600 dark:text-danger-400">
                  شماره موبایل معتبر نیست
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge variant="growth">تکمیل شد</Badge>
                <Badge variant="insight">جدید</Badge>
                <Badge variant="streak">۱۲ روز</Badge>
                <Badge variant="xp">+۱۰ امتیاز</Badge>
                <Badge variant="audio">صوتی</Badge>
                <Badge variant="danger">قفل</Badge>
                <Badge>پیش‌نویس</Badge>
              </div>
              <div className="flex gap-2">
                <Avatar name="سارا" />
                <Avatar name="علی" />
                <Avatar name="مریم" />
                <Avatar name="رضا" />
              </div>
            </Card>
            <Card>
              <EmptyState
                icon={Library}
                title="هنوز کتابی نیست"
                description="وقتی اولین کتاب منتشر شود، اینجا نمایش داده می‌شود."
              />
            </Card>
          </div>
        </Section>
      </main>
    </div>
  );
}
