import {
  ArrowLeft,
  BookOpenText,
  ChartNoAxesColumn,
  Flame,
  HeartHandshake,
  Play,
  Route,
  Sparkles,
  Timer,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { BookCover } from "@/components/learn/book-cover";
import { BRAND, LogoMark } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { toPersianDigits } from "@/lib/persian";
import type { Tone } from "@/lib/tones";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: { absolute: BRAND.tagline },
  description:
    "پات: روزی چند دقیقه یادگیری مدیریت؛ خلاصه کتاب‌ها و مقاله‌های منتخب در مسیرهای گام‌به‌گام. رایگان برای همه.",
};

/** Where every call to action leads: sign-in, which sends signed-in users on to the app. */
const APP_HREF = "/login";

const FEATURES: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: BookOpenText,
    title: "خلاصه کتاب و مقاله",
    text: "چکیده کتاب‌ها و مقاله‌های منتخب مدیریت، در بخش‌های کوتاه چنددقیقه‌ای.",
  },
  {
    icon: Route,
    title: "مسیرهای گام‌به‌گام",
    text: "هر حوزه و هر سبک مدیریتی یک مسیر مرتب دارد؛ فقط گام بعدی را بردارید.",
  },
  {
    icon: Sparkles,
    title: "شخصی برای شما",
    text: "الگوهای مدیریتی خودتان را انتخاب کنید تا پیشنهادها به سبک آن‌ها نزدیک شود.",
  },
  {
    icon: ChartNoAxesColumn,
    title: "پیشرفت روشن",
    text: "زمان مطالعه، روزهای پیاپی و خوانده‌ها؛ همه در یک نگاه.",
  },
];

const STEPS = [
  { title: "وارد شوید", text: "فقط با شماره موبایل؛ بدون فرم طولانی." },
  { title: "الگوی خود را انتخاب کنید", text: "مدیرانی که سبکشان را می‌پسندید." },
  { title: "هر روز یک گام", text: "روزی ۵ تا ۱۵ دقیقه، هر جا که هستید." },
];

/** Sample book summaries shown on the landing page (static, for illustration). */
const BOOKS: {
  title: string;
  author: string;
  tone: Tone;
  track: string;
  minutes: number;
  sections: number;
  text: string;
}[] = [
  {
    title: "از خوب به عالی",
    author: "جیم کالینز",
    tone: "navy",
    track: "استراتژی",
    minutes: 12,
    sections: 4,
    text: "چرا بعضی شرکت‌ها جهش می‌کنند و بقیه نه؛ رهبری فروتن، آدم‌های درست و تمرکز بر یک ایده روشن.",
  },
  {
    title: "پنج اختلال کارکردی تیم",
    author: "پاتریک لنسیونی",
    tone: "teal",
    track: "رهبری و مدیریت تیم",
    minutes: 10,
    sections: 3,
    text: "از بی‌اعتمادی تا بی‌توجهی به نتیجه؛ پنج مانع کار تیمی و راه ساختن تیمی که واقعاً با هم کار می‌کند.",
  },
  {
    title: "رهبران آخر غذا می‌خورند",
    author: "سایمون سینک",
    tone: "wine",
    track: "رهبری خدمتگزار",
    minutes: 9,
    sections: 3,
    text: "رهبری یعنی ساختن حلقه امنیت برای تیم؛ وقتی آدم‌ها احساس امنیت کنند، بهترین کارشان را می‌کنند.",
  },
  {
    title: "عادت‌های اتمی",
    author: "جیمز کلیر",
    tone: "brass",
    track: "بهره‌وری مدیر",
    minutes: 11,
    sections: 4,
    text: "تغییرهای کوچک، نتیجه‌های بزرگ؛ چطور عادت‌های خوب بسازیم و عادت‌های بد را کنار بگذاریم.",
  },
];

const TRACKS = ["رهبری تحول‌آفرین", "مدیریت مالی", "استراتژی", "رهبری خدمتگزار", "بهره‌وری مدیر"];

/** Dark squares of an 8×8 board, faded towards one corner. */
const BOARD = Array.from({ length: 64 }, (_, i) => [i % 8, Math.floor(i / 8)] as const).filter(
  ([x, y]) => (x + y) % 2 === 1,
);

function Chessboard({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 320 320" className={className}>
      {BOARD.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x * 40} y={y * 40} width="40" height="40" fill="currentColor" />
      ))}
    </svg>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-dvh overflow-x-clip">
      {/* header */}
      <header className="sticky top-0 z-30 border-b border-transparent bg-background/80 pt-[env(safe-area-inset-top)] backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5" aria-label={BRAND.name}>
            <LogoMark />
            <span className="text-lg font-black">{BRAND.name}</span>
          </Link>
          <nav className="ms-6 hidden items-center gap-6 text-sm font-bold text-muted-foreground md:flex">
            <a href="#features" className="hover:text-foreground">
              امکانات
            </a>
            <a href="#books" className="hover:text-foreground">
              خلاصه کتاب‌ها
            </a>
            <a href="#how" className="hover:text-foreground">
              چطور کار می‌کند
            </a>
            <a href="#free" className="hover:text-foreground">
              رایگان و خیریه
            </a>
          </nav>
          <div className="ms-auto flex items-center gap-1">
            <ThemeToggle className="rounded-full" />
            <Link
              href={APP_HREF}
              className={buttonVariants({ size: "sm", className: "rounded-full px-4" })}
            >
              ورود به اپ
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* hero */}
        <section className="relative">
          <span
            aria-hidden
            className="absolute -end-40 -top-40 size-[32rem] rounded-full bg-navy-200/40 blur-3xl dark:bg-navy-700/25"
          />
          <span
            aria-hidden
            className="absolute -start-40 top-40 size-96 rounded-full bg-brass-200/40 blur-3xl dark:bg-brass-800/15"
          />
          <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pt-12 pb-20 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:pt-20 lg:pb-28">
            <div className="animate-rise space-y-7 text-center lg:text-start">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-bold text-muted-foreground shadow-card">
                <span className="size-1.5 rounded-full bg-highlight" />
                یادگیری مدیریت، روزی چند دقیقه
              </span>
              <h1 className="text-4xl leading-[1.35] font-black sm:text-5xl sm:leading-[1.3]">
                هر روز،
                <br />
                <span className="text-primary">یک حرکت بهتر</span>
              </h1>
              <p className="mx-auto max-w-lg text-base leading-8 text-muted-foreground sm:text-lg sm:leading-9 lg:mx-0">
                پات خلاصه کتاب‌ها و مقاله‌های منتخب مدیریت را در مسیرهای کوتاه و گام‌به‌گام برایتان
                می‌چیند؛ برای مدیران امروز و فردا که وقتشان کم است.
              </p>
              <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
                <Link
                  href={APP_HREF}
                  className={buttonVariants({
                    size: "lg",
                    className: "h-14 w-full rounded-full px-8 text-lg shadow-float sm:w-auto",
                  })}
                >
                  شروع رایگان
                  <ArrowLeft />
                </Link>
                <a
                  href="#how"
                  className={buttonVariants({
                    variant: "ghost",
                    size: "lg",
                    className: "h-14 rounded-full text-muted-foreground",
                  })}
                >
                  چطور کار می‌کند؟
                </a>
              </div>
              <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground lg:justify-start">
                <li className="flex items-center gap-1.5">
                  <Timer className="size-4 text-highlight" aria-hidden />
                  روزی {toPersianDigits(5)} تا {toPersianDigits(15)} دقیقه
                </li>
                <li className="flex items-center gap-1.5">
                  <HeartHandshake className="size-4 text-highlight" aria-hidden />
                  رایگان برای همه
                </li>
              </ul>
            </div>

            <PhoneMock />
          </div>
        </section>

        {/* tracks strip */}
        <section aria-label="نمونه مسیرها" className="border-y border-border bg-surface">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-3 px-5 py-6 text-sm font-bold text-muted-foreground sm:px-8">
            {TRACKS.map((t) => (
              <span key={t} className="flex items-center gap-2">
                <span className="size-1.5 rotate-45 bg-highlight" aria-hidden />
                {t}
              </span>
            ))}
          </div>
        </section>

        {/* features */}
        <section id="features" className="scroll-mt-20">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
            <SectionHead
              kicker="امکانات"
              title="هر آنچه برای رشد مدیریتی لازم دارید"
              text="ساده، آرام و حرفه‌ای؛ بدون شلوغی و حواس‌پرتی."
            />
            <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map(({ icon: Icon, title, text }) => (
                <li
                  key={title}
                  className="group rounded-3xl border border-border bg-surface p-6 shadow-card transition-shadow hover:shadow-float"
                >
                  <span className="grid size-12 place-items-center rounded-2xl bg-primary-soft text-primary-soft-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-lg font-black">{title}</h3>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* sample book summaries */}
        <section id="books" className="scroll-mt-20 border-t border-border bg-surface">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
            <SectionHead
              kicker="نمونه خلاصه کتاب‌ها"
              title="کتاب‌های مهم مدیریت، در چند دقیقه"
              text="هر خلاصه در چند بخش کوتاه؛ نکته‌های کلیدی، بی‌حاشیه و کاربردی."
            />
            <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {BOOKS.map((b) => (
                <li key={b.title}>
                  <Link
                    href={APP_HREF}
                    className="group flex h-full pressable flex-col rounded-3xl border border-border bg-background p-4 shadow-card transition-shadow hover:shadow-float"
                  >
                    <div className="grid place-items-center rounded-2xl bg-surface-sunken/70 py-6">
                      <BookCover
                        title={b.title}
                        author={b.author}
                        tone={b.tone}
                        className="w-28 transition-transform duration-300 group-hover:-translate-y-1 group-hover:-rotate-2"
                      />
                    </div>
                    <div className="flex flex-1 flex-col px-1 pt-4">
                      <p className="text-xs font-bold text-highlight">{b.track}</p>
                      <h3 className="mt-1.5 text-lg leading-snug font-black">{b.title}</h3>
                      <p className="text-sm text-muted-foreground">{b.author}</p>
                      <p className="mt-3 line-clamp-3 flex-1 text-sm leading-7 text-muted-foreground">
                        {b.text}
                      </p>
                      <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <Timer className="size-3.5" aria-hidden />
                          {toPersianDigits(b.minutes)} دقیقه · {toPersianDigits(b.sections)} بخش
                        </span>
                        <span className="flex items-center gap-1 font-bold text-primary">
                          خواندن
                          <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* how it works */}
        <section id="how" className="scroll-mt-20 bg-surface-sunken/60">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
            <SectionHead kicker="شروع کار" title="در سه گام" />
            <ol className="relative mt-12 grid gap-6 md:grid-cols-3">
              <span
                aria-hidden
                className="absolute inset-x-[16%] top-7 hidden border-t-2 border-dashed border-border-strong md:block"
              />
              {STEPS.map((s, i) => (
                <li key={s.title} className="relative flex flex-col items-center text-center">
                  <span className="grid size-14 place-items-center rounded-2xl bg-primary text-xl font-black text-primary-foreground shadow-float ring-8 ring-background">
                    {toPersianDigits(i + 1)}
                  </span>
                  <h3 className="mt-5 text-lg font-black">{s.title}</h3>
                  <p className="mt-2 max-w-60 text-sm leading-7 text-muted-foreground">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* free and charity */}
        <section id="free" className="scroll-mt-20">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
            <div className="relative overflow-hidden rounded-[2rem] bg-linear-to-br from-navy-800 to-navy-950 px-6 py-14 text-center text-navy-50 shadow-float sm:px-12 lg:py-20">
              <Chessboard className="absolute -bottom-24 -left-24 size-96 [mask-image:radial-gradient(circle_at_bottom_left,black_15%,transparent_70%)] text-navy-700/40" />
              <span
                aria-hidden
                className="absolute -end-24 -top-24 size-72 rounded-full bg-navy-600/30 blur-2xl"
              />
              <div className="relative mx-auto max-w-2xl space-y-6">
                <LogoMark className="mx-auto size-16 rounded-2xl bg-navy-700 ring-1 ring-white/10 [&_svg]:size-9" />
                <h2 className="text-3xl leading-snug font-black sm:text-4xl">
                  رایگان برای همه، به نفع خیریه
                </h2>
                <p className="text-base leading-8 text-navy-200 sm:text-lg">
                  همه امکانات پات رایگان است. اگر خواستید حمایت کنید، تمام این درآمد صرف کارهای
                  خیریه می‌شود.
                </p>
                <Link
                  href={APP_HREF}
                  className="inline-flex h-14 pressable items-center gap-2 rounded-full bg-white px-8 text-lg font-black text-navy-900 shadow-float hover:bg-navy-50"
                >
                  همین حالا شروع کنید
                  <ArrowLeft className="size-5" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 pb-[calc(env(safe-area-inset-bottom)+2rem)] text-sm text-muted-foreground sm:flex-row sm:px-8">
          <span className="flex items-center gap-2">
            <LogoMark className="size-7 rounded-md [&_svg]:size-4" />
            {BRAND.tagline}
          </span>
          <span>© {toPersianDigits(1405)} پات</span>
        </div>
      </footer>
    </div>
  );
}

function SectionHead({ kicker, title, text }: { kicker: string; title: string; text?: string }) {
  return (
    <div className="mx-auto max-w-xl space-y-3 text-center">
      <p className="text-sm font-black text-highlight">{kicker}</p>
      <h2 className="text-3xl leading-snug font-black sm:text-4xl">{title}</h2>
      {text && <p className="text-base leading-8 text-muted-foreground">{text}</p>}
    </div>
  );
}

/** A drawn phone showing the app's home screen; decorative only. */
function PhoneMock() {
  const week = [3, 5, 2, 6, 4, 7, 5];
  return (
    <div
      aria-hidden
      className="relative mx-auto w-full max-w-[19rem] animate-rise lg:max-w-[20rem]"
    >
      <Chessboard className="absolute -end-14 -top-10 size-56 [mask-image:radial-gradient(circle,black_10%,transparent_70%)] text-navy-200/60 dark:text-navy-800/60" />
      <div className="relative rotate-[-3deg] rounded-[2.75rem] border-[10px] border-navy-950 bg-background p-4 pt-8 shadow-[0_40px_80px_-30px_var(--shadow-color),0_20px_40px_-20px_oklch(0_0_0/0.35)] dark:border-black">
        <span className="absolute top-2.5 left-1/2 h-5 w-24 -translate-x-1/2 rounded-full bg-navy-950 dark:bg-black" />

        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-full bg-navy-100 text-sm font-black text-navy-800">
            م
          </span>
          <div className="flex-1">
            <p className="text-[0.6rem] text-muted-foreground">سه‌شنبه ۱۸ آذر</p>
            <p className="text-sm font-black">صبح بخیر، مریم</p>
          </div>
          <span className="flex h-7 items-center gap-1 rounded-full bg-highlight-soft px-2.5 text-xs font-black text-highlight-soft-foreground">
            <Flame className="size-3.5 fill-current" />
            ۱۲
          </span>
        </div>

        <div className="relative mt-4 flex items-center gap-3 overflow-hidden rounded-2xl bg-linear-to-br from-navy-700 to-navy-950 p-3 text-navy-50">
          <span className="grid h-16 w-12 shrink-0 place-items-end rounded-md bg-brass-700 p-1 text-[0.45rem] leading-tight font-black text-brass-50 shadow-cover">
            رهبری تحول‌آفرین
          </span>
          <div className="min-w-0 flex-1 space-y-1.5">
            <p className="text-[0.6rem] font-bold text-brass-300">ادامه خلاصه کتاب</p>
            <p className="text-xs leading-5 font-black">رهبری در عصر تغییر</p>
            <span className="block h-1 overflow-hidden rounded-full bg-white/20">
              <span className="block h-full w-2/3 rounded-full bg-brass-300" />
            </span>
          </div>
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-navy-900">
            <Play className="size-3.5 -scale-x-100 fill-current" />
          </span>
        </div>

        <p className="mt-4 text-xs font-black">سبک‌های نزدیک به شما</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-teal-50 p-2.5 text-teal-800 dark:bg-teal-900/60 dark:text-teal-100">
            <Route className="size-4" />
            <p className="mt-3 text-[0.65rem] font-black">رهبری موقعیتی</p>
            <span className="mt-1.5 block h-1 rounded-full bg-teal-200 dark:bg-teal-800">
              <span className="block h-full w-1/2 rounded-full bg-teal-600 dark:bg-teal-300" />
            </span>
          </div>
          <div className="rounded-xl bg-wine-50 p-2.5 text-wine-800 dark:bg-wine-900/60 dark:text-wine-100">
            <BookOpenText className="size-4" />
            <p className="mt-3 text-[0.65rem] font-black">مدیریت کوچینگ</p>
            <span className="mt-1.5 block h-1 rounded-full bg-wine-200 dark:bg-wine-800">
              <span className="block h-full w-1/4 rounded-full bg-wine-600 dark:bg-wine-300" />
            </span>
          </div>
        </div>

        <div className="mt-3 rounded-xl border border-border bg-surface p-3">
          <p className="text-[0.65rem] font-black">مطالعه این هفته</p>
          <div className="mt-2 flex h-14 items-end gap-1.5">
            {week.map((h, i) => (
              <span
                key={i}
                className={cn(
                  "flex-1 rounded-t-sm",
                  i === 5 ? "bg-highlight" : "bg-navy-200 dark:bg-navy-700",
                )}
                style={{ height: `${(h / 7) * 100}%` }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* floating badge */}
      <div className="absolute -start-6 -bottom-5 flex rotate-[2deg] items-center gap-2 rounded-2xl border border-border bg-surface px-3 py-2.5 shadow-float sm:-start-12">
        <span className="grid size-8 place-items-center rounded-xl bg-success-soft text-success-soft-foreground">
          <ChartNoAxesColumn className="size-4" />
        </span>
        <div className="leading-tight">
          <p className="text-[0.65rem] text-muted-foreground">این هفته</p>
          <p className="text-xs font-black">۳ ساعت مطالعه</p>
        </div>
      </div>
    </div>
  );
}
