import {
  BookOpenText,
  ChartNoAxesColumn,
  HeartHandshake,
  MessagesSquare,
  Route,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import { BRAND, LogoMark } from "@/components/layout/logo";
import { PageHeader } from "@/components/shell/app-bar";
import { toPersianDigits } from "@/lib/persian";

export const metadata: Metadata = { title: "کامیونیتی" };

const FEATURES: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Route,
    title: "مسیرهای گام‌به‌گام",
    text: "هر سبک مدیریتی و هر حوزه (مالی، استراتژی، تیم…) یک مسیر مرتب دارد؛ از مبانی تا کاربرد.",
  },
  {
    icon: BookOpenText,
    title: "خلاصه کتاب و مقاله",
    text: "مهم‌ترین کتاب‌ها و مقاله‌های مدیریت، کوتاه و بخش‌به‌بخش؛ مناسب چند دقیقه مطالعه در روز.",
  },
  {
    icon: Sparkles,
    title: "پیشنهاد بر اساس الگوهای شما",
    text: "مدیرانی را که الگوی شما هستند انتخاب کنید؛ صفحه خانه بر اساس سبک آن‌ها برایتان چیده می‌شود.",
  },
  {
    icon: ChartNoAxesColumn,
    title: "گزارش پیشرفت",
    text: "زمان مطالعه، روزهای پیاپی و کتاب‌ها و مقاله‌های خوانده‌شده را در پروفایل ببینید.",
  },
];

/** Suggested amounts, in thousand tomans. Payment is not connected yet. */
const AMOUNTS = [50, 100, 200, 500];

export default function CommunityPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="کامیونیتی" />

      {/* coming soon */}
      <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-navy-700 to-navy-950 p-5 text-navy-50 shadow-float">
        <span className="absolute -end-10 -top-10 size-40 rounded-full bg-white/6" aria-hidden />
        <MessagesSquare
          className="absolute -start-6 -bottom-6 size-32 opacity-10"
          strokeWidth={1.25}
          aria-hidden
        />
        <div className="relative space-y-2">
          <span className="inline-flex h-7 items-center rounded-full bg-white/15 px-3 text-xs font-bold text-brass-300">
            به‌زودی
          </span>
          <h2 className="text-xl font-black">کامیونیتی مدیران پات</h2>
          <p className="text-sm leading-7 opacity-90">
            جایی برای گفت‌وگو با مدیران دیگر، اشتراک تجربه‌ها و یادگیری جمعی. تا آماده شدنش، اینجا
            با پات بیشتر آشنا شوید.
          </p>
        </div>
      </section>

      {/* what Pat is */}
      <section aria-labelledby="about" className="space-y-4 rounded-3xl bg-surface p-5 shadow-soft">
        <div className="flex items-center gap-3">
          <LogoMark className="size-11 rounded-2xl [&_svg]:size-6" />
          <div>
            <h2 id="about" className="font-black">
              پات چیست؟
            </h2>
            <p className="text-xs text-highlight">{BRAND.tagline}</p>
          </div>
        </div>
        <p className="text-sm leading-7 text-muted-foreground">
          پات اپ یادگیری مدیریت برای مدیران امروز و فردا است. خلاصه کتاب‌ها و مقاله‌های منتخب در
          مسیرهای گام‌به‌گام چیده شده‌اند، تا هر روز با چند دقیقه مطالعه، یک قدم مدیر بهتری شوید.
        </p>
        <ul className="space-y-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground">
                <Icon className="size-5" aria-hidden />
              </span>
              <div className="space-y-0.5">
                <h3 className="text-sm font-bold">{title}</h3>
                <p className="text-xs leading-6 text-muted-foreground">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* support: all income goes to charity */}
      <section
        aria-labelledby="support"
        className="space-y-4 rounded-3xl bg-highlight-soft p-5 text-highlight-soft-foreground"
      >
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-highlight text-white dark:text-background">
            <HeartHandshake className="size-6" aria-hidden />
          </span>
          <div>
            <h2 id="support" className="font-black">
              حمایت از پات، کمک به خیریه
            </h2>
            <p className="text-xs opacity-80">درآمد پات صرف امور خیریه می‌شود</p>
          </div>
        </div>
        <p className="text-sm leading-7">
          پات برای همه رایگان است. اگر از آن استفاده می‌کنید و دوست دارید حمایت کنید، مبلغ حمایت شما
          به‌طور کامل صرف امور خیریه می‌شود.
        </p>
        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm font-bold">مبلغ حمایت</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {AMOUNTS.map((a, i) => (
              <label key={a} className="cursor-pointer">
                <input
                  type="radio"
                  name="amount"
                  value={a}
                  defaultChecked={i === 1}
                  className="peer sr-only"
                />
                <span className="flex h-12 items-center justify-center rounded-full bg-surface text-sm font-bold shadow-soft transition-colors peer-checked:bg-highlight peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-ring dark:peer-checked:text-background">
                  {toPersianDigits(a)} هزار تومان
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <button
          type="button"
          disabled
          className="h-13 w-full cursor-not-allowed rounded-full bg-highlight text-base font-bold text-white opacity-60 dark:text-background"
        >
          پرداخت آنلاین به‌زودی فعال می‌شود
        </button>
      </section>
    </div>
  );
}
