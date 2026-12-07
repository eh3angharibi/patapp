import { BookCover } from "./book-cover";
import type { Tone } from "@/lib/tones";

const BOOKS: { title: string; author: string; tone: Tone }[] = [
  { title: "عادت‌های اتمی", author: "جیمز کلیر", tone: "growth" },
  { title: "کار عمیق", author: "کال نیوپورت", tone: "insight" },
  { title: "مدیر یک‌دقیقه‌ای", author: "کن بلانچارد", tone: "streak" },
  { title: "هوش هیجانی", author: "دنیل گلمن", tone: "plum" },
  { title: "از خوب به عالی", author: "جیم کالینز", tone: "audio" },
  { title: "هفت عادت", author: "استیون کاوی", tone: "xp" },
  { title: "اول با چرا شروع کن", author: "سایمون سینک", tone: "insight" },
  { title: "تفکر سریع و کند", author: "کانمن", tone: "growth" },
  { title: "مانع همان راه است", author: "رایان هالیدی", tone: "streak" },
  { title: "اصول", author: "ری دالیو", tone: "audio" },
  { title: "ایکیگای", author: "گارسیا", tone: "plum" },
  { title: "مذاکره بدون شکست", author: "فیشر", tone: "xp" },
];

/** Decorative wall of book covers that fades into the page. */
export function BookCollage({ className }: { className?: string }) {
  return (
    <div aria-hidden className={className}>
      <div className="grid scale-110 rotate-[-6deg] grid-cols-4 gap-3 [mask-image:linear-gradient(to_bottom,black_45%,transparent)]">
        {BOOKS.map((b, i) => (
          <BookCover key={b.title} {...b} className={i % 2 ? "translate-y-6" : undefined} />
        ))}
      </div>
    </div>
  );
}
