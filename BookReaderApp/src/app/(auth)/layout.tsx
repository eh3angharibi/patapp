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

/**
 * Sign-in frame, shaped like an app's welcome screen.
 * - mobile:  a brand hero on top and the form in a sheet that overlaps it
 * - desktop: the hero becomes a side panel and the form sits centred beside it
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-navy-950 lg:grid lg:grid-cols-[1fr_minmax(0,34rem)] lg:bg-background">
      {/* brand hero */}
      <section className="relative overflow-hidden bg-linear-to-b from-navy-800 to-navy-950 text-navy-50 lg:order-2">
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
        <span
          aria-hidden
          className="absolute -end-24 -top-24 size-72 rounded-full bg-navy-600/25 blur-2xl"
        />

        <div className="relative mx-auto flex max-w-md flex-col px-6 pt-[calc(env(safe-area-inset-top)+0.75rem)] pb-14 lg:h-full lg:justify-center lg:px-12 lg:py-12">
          <div className="flex justify-end lg:absolute lg:end-6 lg:top-6">
            <ThemeToggle className="rounded-full text-navy-100 hover:bg-white/10" />
          </div>
          <div className="flex flex-col items-center gap-4 text-center lg:items-start lg:text-start">
            <LogoMark className="size-18 rounded-[1.4rem] bg-navy-700 shadow-float ring-1 ring-white/10 [&_svg]:size-10" />
            <div className="space-y-2">
              <p className="text-3xl font-black">{BRAND.name}</p>
              <p className="text-sm font-bold text-brass-300">{BRAND.slogan}</p>
            </div>
            <h1 className="hidden text-3xl leading-snug font-black lg:block">
              مدیریت را آگاهانه و گام‌به‌گام بیاموزید
            </h1>
          </div>
          <ul className="mt-8 hidden space-y-4 lg:block">
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-navy-100">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-brass-300">
                  <Icon className="size-[1.125rem]" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* form sheet */}
      <main className="relative z-10 -mt-8 flex-1 animate-rise rounded-t-[2rem] bg-background px-5 pt-7 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] lg:mt-0 lg:flex lg:items-center lg:justify-center lg:rounded-none lg:px-8 lg:py-12">
        <div className="mx-auto w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
