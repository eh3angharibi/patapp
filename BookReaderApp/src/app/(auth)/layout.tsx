import { BookOpenText, ChartNoAxesColumn, Route } from "lucide-react";
import type { ReactNode } from "react";
import { BRAND, LogoMark } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";

const POINTS = [
  { icon: Route, text: "مسیرهای یادگیری مرحله‌به‌مرحله در هر حوزه مدیریتی" },
  { icon: BookOpenText, text: "خلاصه کتاب‌ها و مقاله‌های منتخب برای مدیران" },
  { icon: ChartNoAxesColumn, text: "گزارش روشن از پیشرفت و زمان مطالعه شما" },
];

/** Dark squares of an 8×8 board, faded towards one corner. */
const BOARD = Array.from({ length: 64 }, (_, i) => [i % 8, Math.floor(i / 8)] as const).filter(
  ([x, y]) => (x + y) % 2 === 1 && x + (7 - y) < 9,
);

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[1fr_minmax(0,34rem)]">
      {/* Brand panel: compact on mobile, full column on desktop. */}
      <section className="relative overflow-hidden bg-navy-900 text-navy-50 lg:order-2">
        {/* A faint corner of a chessboard: the brand's "one move a day". */}
        <svg
          aria-hidden
          viewBox="0 0 320 320"
          className="absolute -bottom-16 -left-16 size-80 [mask-image:radial-gradient(circle_at_bottom_left,black_20%,transparent_75%)] text-navy-700/40"
        >
          {BOARD.map(([x, y]) => (
            <rect
              key={`${x}-${y}`}
              x={x * 40}
              y={y * 40}
              width="40"
              height="40"
              fill="currentColor"
            />
          ))}
          <circle cx="100" cy="180" r="7" className="fill-brass-300" />
        </svg>
        <div className="relative mx-auto flex max-w-md flex-col gap-6 px-6 pt-6 pb-10 lg:h-full lg:justify-center lg:px-12">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2.5">
              <LogoMark className="bg-navy-700" />
              <span className="text-lg font-black">{BRAND.name}</span>
            </span>
            <ThemeToggle className="text-navy-100 hover:bg-navy-800" />
          </div>
          <div className="space-y-3">
            <p className="text-sm font-bold text-brass-300">{BRAND.tagline}</p>
            <h1 className="text-2xl leading-snug font-black lg:text-3xl">
              مدیریت را آگاهانه و گام‌به‌گام بیاموزید
            </h1>
          </div>
          <ul className="hidden space-y-4 lg:block">
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-navy-100">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-navy-800 text-brass-300">
                  <Icon className="size-[1.125rem]" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <main className="flex items-start justify-center px-4 py-8 lg:items-center">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
