"use client";

import {
  ArrowLeft,
  BookOpenText,
  Check,
  Flame,
  Loader2,
  Route,
  type LucideIcon,
} from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { LogoMark } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { toPersianDigits } from "@/lib/persian";
import { RoleModelAvatar } from "@/components/learn/role-model-avatar";
import { ROLE_MODELS, type RoleModel } from "@/lib/role-models";
import { TONES } from "@/lib/tones";
import { cn } from "@/lib/utils";
import { saveRoleModelsAction } from "./actions";

type Mode = "first-run" | "edit" | "replay";
/** Uploaded photo (media id) per role model id. */
type Photos = Record<string, string>;

type Slide = {
  icon: LucideIcon;
  /** Small icons orbiting the main one. */
  orbit: LucideIcon[];
  hero: string;
  title: string;
  text: string;
};

const SLIDES: Slide[] = [
  {
    icon: BookOpenText,
    orbit: [Flame, Route],
    hero: TONES.navy.hero,
    title: "هر روز، یک حرکت بهتر",
    text: "روزی چند دقیقه کافی است: خلاصه کتاب‌ها و مقاله‌های منتخب مدیریت، کوتاه و کاربردی.",
  },
  {
    icon: Route,
    orbit: [BookOpenText, Check],
    hero: TONES.teal.hero,
    title: "مسیرهای گام‌به‌گام",
    text: "هر سبک مدیریتی و هر حوزه یک مسیر مرتب دارد، از مبانی تا کاربرد. فقط گام بعدی را بردارید.",
  },
  {
    icon: Flame,
    orbit: [Check, BookOpenText],
    hero: TONES.brass.hero,
    title: "پیشرفتتان را ببینید",
    text: "زمان مطالعه، روزهای پیاپی و کتاب‌های خوانده‌شده؛ همه در یک نگاه، در پروفایل شما.",
  },
];

/**
 * First-run intro: three swipeable slides, then a picker of well-known managers whose
 * styles steer the home screen. With mode "edit" (from the profile) it opens at the picker.
 */
export function IntroFlow({
  mode,
  initial,
  photos,
}: {
  mode: Mode;
  initial: string[];
  photos: Photos;
}) {
  const [step, setStep] = useState<"slides" | "pick">(mode === "edit" ? "pick" : "slides");
  return step === "slides" ? (
    <Slides onDone={() => setStep("pick")} />
  ) : (
    <Picker mode={mode} initial={initial} photos={photos} />
  );
}

function Slides({ onDone }: { onDone: () => void }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const last = index === SLIDES.length - 1;

  function goTo(i: number) {
    const el = track.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl";
    el.scrollTo({ left: (rtl ? -1 : 1) * i * el.clientWidth, behavior: "smooth" });
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col pt-[env(safe-area-inset-top)] pb-[calc(env(safe-area-inset-bottom)+1.25rem)]">
      <div className="flex h-14 items-center justify-between px-5">
        <span className="flex items-center gap-2 font-black">
          <LogoMark className="size-8 rounded-xl [&_svg]:size-4" /> پات
        </span>
        <button
          type="button"
          onClick={onDone}
          className="h-10 rounded-full px-4 text-sm font-bold text-muted-foreground hover:bg-surface-sunken"
        >
          رد شدن
        </button>
      </div>

      <div
        ref={track}
        onScroll={(e) => {
          const el = e.currentTarget;
          setIndex(Math.round(Math.abs(el.scrollLeft) / el.clientWidth));
        }}
        className="no-scrollbar flex flex-1 snap-x snap-mandatory overflow-x-auto"
        aria-roledescription="اسلایدها"
      >
        {SLIDES.map((s, i) => (
          <section
            key={s.title}
            aria-label={`${toPersianDigits(i + 1)} از ${toPersianDigits(SLIDES.length)}`}
            className="flex w-full shrink-0 snap-center flex-col items-center justify-center gap-10 px-8 text-center"
          >
            <Illustration slide={s} />
            <div className="space-y-3">
              <h1 className="text-2xl font-black">{s.title}</h1>
              <p className="leading-8 text-muted-foreground">{s.text}</p>
            </div>
          </section>
        ))}
      </div>

      <div className="space-y-6 px-5 pt-4">
        <div className="flex justify-center gap-2" aria-hidden>
          {SLIDES.map((s, i) => (
            <span
              key={s.title}
              className={cn(
                "h-2 rounded-full transition-all duration-300",
                i === index ? "w-6 bg-primary" : "w-2 bg-border-strong",
              )}
            />
          ))}
        </div>
        <Button
          size="lg"
          className="h-13 w-full rounded-full text-base"
          onClick={() => (last ? onDone() : goTo(index + 1))}
        >
          {last ? "شروع کنیم" : "بعدی"} <ArrowLeft />
        </Button>
      </div>
    </main>
  );
}

function Illustration({ slide }: { slide: Slide }) {
  const [OrbitA, OrbitB] = slide.orbit;
  return (
    <div className="relative size-64" aria-hidden>
      <span className="absolute inset-0 rounded-full border border-dashed border-border-strong" />
      <span className="absolute inset-8 rounded-full bg-surface-sunken" />
      <span
        className={cn(
          "absolute inset-14 grid place-items-center rounded-full shadow-float",
          slide.hero,
        )}
      >
        <slide.icon className="size-16" strokeWidth={1.5} />
      </span>
      {OrbitA && (
        <span className="absolute end-1 top-6 grid size-14 place-items-center rounded-2xl bg-surface text-highlight shadow-float">
          <OrbitA className="size-6" />
        </span>
      )}
      {OrbitB && (
        <span className="absolute start-0 bottom-8 grid size-12 place-items-center rounded-full bg-surface text-primary shadow-float">
          <OrbitB className="size-5" />
        </span>
      )}
    </div>
  );
}

function Picker({ mode, initial, photos }: { mode: Mode; initial: string[]; photos: Photos }) {
  const [picked, setPicked] = useState<Set<string>>(new Set(initial));
  const [pending, start] = useTransition();
  const [skipping, setSkipping] = useState(false);

  const toggle = (id: string) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const save = (ids: string[], skip = false) => {
    setSkipping(skip);
    start(() => saveRoleModelsAction(ids, mode === "edit" ? "profile" : "intro"));
  };

  const groups: { title: string; items: RoleModel[] }[] = [
    { title: "مدیران ایرانی", items: ROLE_MODELS.filter((m) => m.origin === "iran") },
    { title: "مدیران جهانی", items: ROLE_MODELS.filter((m) => m.origin === "global") },
  ];

  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col pt-[calc(env(safe-area-inset-top)+1.5rem)]">
      <header className="space-y-2 px-5">
        <h1 className="text-2xl font-black">الگوهای مدیریتی شما چه کسانی‌اند؟</h1>
        <p className="leading-7 text-muted-foreground">
          چند مدیر را انتخاب کنید؛ پیشنهادهای صفحه خانه بر اساس سبک مدیریتی آن‌ها برای شما چیده
          می‌شود.
        </p>
      </header>

      <div className="flex-1 space-y-8 px-5 pt-7 pb-8">
        {groups.map((g) => (
          <section key={g.title} className="space-y-4" aria-label={g.title}>
            <h2 className="font-black">{g.title}</h2>
            <ul className="grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4">
              {g.items.map((m) => {
                const on = picked.has(m.id);
                return (
                  <li key={m.id}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(m.id)}
                      className="flex w-full pressable flex-col items-center gap-2 text-center"
                    >
                      <span className="relative">
                        <RoleModelAvatar
                          model={m}
                          photo={photos[m.id]}
                          className={cn(
                            "size-20 text-xl ring-offset-4 ring-offset-background transition-shadow",
                            on && "ring-3 ring-primary",
                          )}
                        />
                        <span
                          className={cn(
                            "absolute -end-1 -bottom-1 grid size-7 place-items-center rounded-full bg-primary text-primary-foreground ring-3 ring-background transition-transform",
                            on ? "scale-100" : "scale-0",
                          )}
                        >
                          <Check className="size-4" strokeWidth={3} />
                        </span>
                      </span>
                      <span className="space-y-0.5">
                        <span className="block text-sm leading-5 font-bold">{m.name}</span>
                        <span className="line-clamp-2 block text-[0.7rem] leading-4 text-muted-foreground">
                          {m.role}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      <div className="sticky bottom-0 space-y-2 border-t bg-background/90 px-5 pt-3 pb-[calc(env(safe-area-inset-bottom)+1rem)] backdrop-blur-xl">
        <Button
          size="lg"
          className="h-13 w-full rounded-full text-base"
          disabled={pending || picked.size === 0}
          onClick={() => save([...picked])}
        >
          {pending && !skipping && <Loader2 className="animate-spin" />}
          {picked.size === 0
            ? "دست‌کم یک نفر را انتخاب کنید"
            : `${mode === "edit" ? "ذخیره" : "ورود به پات"} (${toPersianDigits(picked.size)} نفر)`}
        </Button>
        {mode === "first-run" && (
          <Button
            variant="ghost"
            className="h-11 w-full rounded-full text-muted-foreground"
            disabled={pending}
            onClick={() => save([], true)}
          >
            {pending && skipping && <Loader2 className="animate-spin" />}
            بعداً انتخاب می‌کنم
          </Button>
        )}
      </div>
    </main>
  );
}
