import { ArrowLeft, Flame, Play } from "lucide-react";
import Link from "next/link";
import { createElement } from "react";
import { ContentBubble, ContentThumb } from "@/components/learn/content-row";
import { RoleModelAvatar } from "@/components/learn/role-model-avatar";
import { TrackBubble, TrackCard, TrackPhoto } from "@/components/learn/track-card";
import { SectionTitle } from "@/components/shell/app-bar";
import { Avatar } from "@/components/ui/avatar";
import { Shelf } from "@/components/ui/shelf";
import { KIND_LABEL } from "@/lib/labels";
import { toPersianDigits } from "@/lib/persian";
import { preferredStyles, roleModel } from "@/lib/role-models";
import { persianDate } from "@/lib/time";
import { TONES, toneOf } from "@/lib/tones";
import { trackIcon } from "@/lib/track-icons";
import { cn } from "@/lib/utils";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import {
  contentIdsInTracks,
  getContinueReading,
  getLearnerReport,
  listLibrary,
  listTracks,
} from "@/server/services/learning";
import { getRoleModelPhotos } from "@/server/services/role-models";
import { getOnboarding } from "@/server/services/users";

/** A shelf that scrolls sideways on phones and bleeds to the screen edge. */
const SHELF =
  "no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:px-0";

function greeting(now: Date) {
  const hour = Number(
    new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      hourCycle: "h23",
      timeZone: "Asia/Tehran",
    }).format(now),
  );
  if (hour < 5) return "شب بخیر";
  if (hour < 12) return "صبح بخیر";
  if (hour < 17) return "روز بخیر";
  return "عصر بخیر";
}

export default async function HomePage() {
  const { user } = await requireUser();
  const [report, current, tracks, latest, { roleModels }, photos] = await Promise.all([
    getLearnerReport(db, user.id),
    getContinueReading(db, user.id),
    listTracks(db, user.id),
    listLibrary(db, user.id),
    getOnboarding(user.id),
    getRoleModelPhotos(db),
  ]);
  const now = new Date();
  const firstName = user.name.split(" ")[0];

  // Personal order: styles of the role models picked in the intro come first.
  const prefs = preferredStyles(roleModels);
  const rank = (slug: string) => {
    const i = prefs.indexOf(slug);
    return i === -1 ? prefs.length : i;
  };
  const styles = [...tracks.styles].sort((a, b) => rank(a.slug) - rank(b.slug));
  const { categories } = tracks;
  const personal = prefs.length > 0;
  const suggested = personal ? styles[0] : categories[0];
  // The picked models behind the suggestion, for "like …" under it.
  const models = roleModels.map(roleModel).filter((m) => m !== undefined);
  const behind = suggested ? models.filter((m) => m.styles.includes(suggested.slug)) : [];

  const near = await contentIdsInTracks(db, prefs.slice(0, 2));
  const fresh = latest
    .filter((c) => !c.completedAt)
    .sort((a, b) => Number(near.has(b.id)) - Number(near.has(a.id)))
    .slice(0, 10);

  return (
    <div className="space-y-7">
      {/* app bar: greeting, streak, profile */}
      <header className="flex items-center gap-3 pt-1">
        <Link href="/profile" aria-label="پروفایل" className="pressable rounded-full">
          <Avatar name={user.name} className="size-11 text-lg" />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-muted-foreground">{persianDate(now)}</p>
          <h1 className="truncate text-xl font-black">
            {greeting(now)}، {firstName}
          </h1>
        </div>
        <span
          className={cn(
            "flex h-9 shrink-0 items-center gap-1 rounded-full px-3 text-sm font-black",
            report.streak > 0
              ? "bg-highlight-soft text-highlight-soft-foreground"
              : "bg-surface-sunken text-muted-foreground",
          )}
          aria-label={`${toPersianDigits(report.streak)} روز پیاپی`}
        >
          <Flame className={cn("size-4", report.streak > 0 && "fill-current")} aria-hidden />
          <span className="figures">{toPersianDigits(report.streak)}</span>
        </span>
      </header>

      {/* hero: continue reading, or where to start */}
      {current ? (
        <Link
          href={`/read/${current.slug}`}
          className="relative flex pressable items-center gap-4 overflow-hidden rounded-3xl bg-linear-to-br from-navy-700 to-navy-950 p-4 text-navy-50 shadow-float"
        >
          <span
            className="absolute -start-10 -top-16 size-44 rounded-full bg-white/6"
            aria-hidden
          />
          <ContentThumb
            kind={current.kind}
            title={current.title}
            author={current.author}
            coverId={current.coverMediaId}
            className="relative w-20"
          />
          <div className="relative min-w-0 flex-1 space-y-2">
            <p className="text-xs font-bold text-brass-300">ادامه {KIND_LABEL[current.kind]}</p>
            <h2 className="line-clamp-2 leading-snug font-black">{current.title}</h2>
            <div className="flex items-center gap-2">
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/20">
                <span
                  className="block h-full rounded-full bg-brass-300"
                  style={{
                    width: `${(current.sectionsDone / Math.max(1, current.sectionsTotal)) * 100}%`,
                  }}
                />
              </span>
              <span className="shrink-0 figures text-xs opacity-80">
                {toPersianDigits(current.sectionsDone)}/{toPersianDigits(current.sectionsTotal)}
              </span>
            </div>
          </div>
          <span className="relative grid size-11 shrink-0 place-items-center rounded-full bg-white text-navy-900">
            <Play className="size-5 -scale-x-100 fill-current" aria-hidden />
          </span>
        </Link>
      ) : null}

      {suggested && (personal || !current) && (
        <Link
          href={`/paths/${suggested.slug}`}
          className={cn(
            "relative block pressable space-y-4 overflow-hidden rounded-3xl p-5 shadow-float",
            TONES[toneOf(suggested.tone)].hero,
            suggested.coverMediaId && "min-h-52 text-white",
          )}
        >
          {suggested.coverMediaId ? (
            <TrackPhoto mediaId={suggested.coverMediaId} />
          ) : (
            createElement(trackIcon(suggested.icon), {
              "aria-hidden": true,
              strokeWidth: 1.25,
              className: "absolute -end-8 -bottom-8 size-44 opacity-15",
            })
          )}
          <div className="relative space-y-1.5">
            <p className="text-xs font-bold opacity-85">
              {personal ? "پیشنهاد ویژه شما" : "پیشنهاد برای شروع"}
            </p>
            <h2 className="text-xl font-black">{suggested.title}</h2>
            <p className="max-w-xs text-sm leading-6 opacity-85">{suggested.tagline}</p>
          </div>
          {behind.length > 0 && (
            <div className="relative flex items-center gap-2">
              <span className="flex -space-x-2 space-x-reverse" aria-hidden>
                {behind.slice(0, 3).map((m) => (
                  <RoleModelAvatar
                    key={m.id}
                    model={m}
                    photo={photos[m.id]}
                    className="size-7 text-[0.6rem] ring-2 ring-white/70"
                  />
                ))}
              </span>
              <span className="text-xs opacity-90">
                سبک{" "}
                {behind
                  .slice(0, 2)
                  .map((m) => m.name)
                  .join(" و ")}
              </span>
            </div>
          )}
          <span className="relative inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-black text-navy-900">
            {suggested.done > 0 ? "ادامه مسیر" : "شروع مسیر"} <ArrowLeft className="size-4" />
          </span>
        </Link>
      )}

      {styles.length > 0 && (
        <section aria-labelledby="styles" className="space-y-3">
          <SectionTitle id="styles" title={personal ? "سبک‌های نزدیک به شما" : "سبک‌های مدیریتی"} />
          <Shelf
            label="سبک‌های مدیریتی"
            className={cn(SHELF, "lg:grid lg:grid-cols-2 xl:grid-cols-3")}
          >
            {styles.map((t) => (
              <li
                key={t.id}
                className="w-[78%] max-w-80 shrink-0 snap-start lg:w-auto lg:max-w-none"
              >
                <TrackCard track={t} className="h-full" />
              </li>
            ))}
          </Shelf>
        </section>
      )}

      {fresh.length > 0 && (
        <section aria-labelledby="fresh" className="space-y-3">
          <SectionTitle
            id="fresh"
            title={personal ? "پیشنهاد مطالعه برای شما" : "تازه‌ها برای شما"}
            href="/library"
          />
          <Shelf label="پیشنهاد مطالعه" className={SHELF}>
            {fresh.map((item) => (
              <li key={item.id} className="w-24 shrink-0 snap-start">
                <ContentBubble item={item} />
              </li>
            ))}
          </Shelf>
        </section>
      )}

      {categories.length > 0 && (
        <section aria-labelledby="categories" className="space-y-3">
          <SectionTitle id="categories" title="دسته‌بندی‌ها" />
          <ul className="grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-6">
            {categories.map((t) => (
              <li key={t.id}>
                <TrackBubble track={t} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
