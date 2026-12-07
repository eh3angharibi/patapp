import { toPersianDigits } from "./persian";

export const APP_TIME_ZONE = "Asia/Tehran";

/** Calendar day (YYYY-MM-DD) of `date` in Tehran, the day boundary for streaks. */
export function tehranDay(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: APP_TIME_ZONE }).format(date);
}

/** Adds whole days to a YYYY-MM-DD string. */
export function addDays(day: string, delta: number): string {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

/**
 * Consecutive active days ending today, or yesterday if today has no activity
 * yet (so the streak does not look broken first thing in the morning).
 */
export function computeStreak(activeDays: Iterable<string>, today: string): number {
  const set = new Set(activeDays);
  let day = set.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (set.has(day)) {
    streak++;
    day = addDays(day, -1);
  }
  return streak;
}

/** "۳ ساعت و ۲۰ دقیقه", "۴۵ دقیقه", "کمتر از یک دقیقه". */
export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  if (minutes < 1) return "کمتر از یک دقیقه";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${toPersianDigits(m)} دقیقه`;
  return m === 0
    ? `${toPersianDigits(h)} ساعت`
    : `${toPersianDigits(h)} ساعت و ${toPersianDigits(m)} دقیقه`;
}

/** Compact form for stat tiles: { value: "۳:۲۰", unit: "ساعت" } or { value: "۴۵", unit: "دقیقه" }. */
export function durationParts(seconds: number): { value: string; unit: string } {
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return { value: toPersianDigits(minutes), unit: "دقیقه" };
  const h = Math.floor(minutes / 60);
  const m = String(minutes % 60).padStart(2, "0");
  return { value: toPersianDigits(`${h}:${m}`), unit: "ساعت" };
}

/** Long Persian (Solar Hijri) date, e.g. «دوشنبه ۱۶ آذر ۱۴۰۵». */
export function persianDate(date: Date): string {
  const parts = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone: APP_TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";
  return `${part("weekday")} ${part("day")} ${part("month")} ${part("year")}`;
}

/** Short weekday, e.g. «ش», for chart labels. */
export function persianWeekdayShort(day: string): string {
  return new Intl.DateTimeFormat("fa-IR", { weekday: "narrow", timeZone: "UTC" }).format(
    new Date(`${day}T12:00:00Z`),
  );
}
