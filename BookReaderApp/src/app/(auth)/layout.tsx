import type { ReactNode } from "react";
import { BookCollage } from "@/components/learn/book-collage";
import { LogoMark } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-dvh overflow-hidden lg:grid lg:grid-cols-2">
      <div className="absolute end-3 top-3 z-20">
        <ThemeToggle />
      </div>

      {/* Hero: book wall + promise. Top on mobile, end column on desktop. */}
      <section className="relative flex flex-col items-center overflow-hidden lg:order-2 lg:justify-center lg:bg-surface-sunken">
        <BookCollage className="h-64 w-full max-w-xl overflow-hidden px-2 pt-2 sm:h-72 lg:absolute lg:inset-0 lg:h-full lg:max-w-none lg:p-10" />
        <div className="relative -mt-10 flex flex-col items-center px-6 text-center lg:mt-0 lg:rounded-3xl lg:bg-surface/85 lg:p-10 lg:shadow-float lg:backdrop-blur">
          <LogoMark className="size-16 rounded-2xl ring-8 ring-background lg:ring-surface [&_svg]:size-9" />
          <h1 className="mt-4 text-2xl font-black lg:text-3xl">
            مدیریت را روزی چند دقیقه یاد بگیر
          </h1>
          <p className="mt-2 max-w-xs text-muted-foreground">
            خلاصه بهترین کتاب‌های مدیریت، به شکل درس‌های کوتاه، آزمونک و پادکست.
          </p>
        </div>
      </section>

      <main className="relative z-10 flex items-start justify-center px-4 pt-8 pb-16 lg:items-center lg:pt-16">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
