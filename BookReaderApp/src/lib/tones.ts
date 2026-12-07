/**
 * Track tones: quiet tints that tell categories and styles apart without
 * shouting. Only the icon tile and the cover use them; text stays neutral.
 * Class names are literal so Tailwind can see them.
 */
export const TONES = {
  navy: {
    tile: "bg-navy-50 text-navy-700 dark:bg-navy-900/60 dark:text-navy-200",
    cover: "bg-navy-800 text-navy-50",
    bar: "bg-navy-600 dark:bg-navy-300",
  },
  teal: {
    tile: "bg-teal-50 text-teal-700 dark:bg-teal-900/60 dark:text-teal-200",
    cover: "bg-teal-800 text-teal-50",
    bar: "bg-teal-600 dark:bg-teal-300",
  },
  wine: {
    tile: "bg-wine-50 text-wine-700 dark:bg-wine-900/60 dark:text-wine-200",
    cover: "bg-wine-800 text-wine-50",
    bar: "bg-wine-600 dark:bg-wine-300",
  },
  olive: {
    tile: "bg-olive-50 text-olive-700 dark:bg-olive-900/60 dark:text-olive-200",
    cover: "bg-olive-800 text-olive-50",
    bar: "bg-olive-600 dark:bg-olive-300",
  },
  brass: {
    tile: "bg-brass-50 text-brass-800 dark:bg-brass-900/60 dark:text-brass-200",
    cover: "bg-brass-700 text-brass-50",
    bar: "bg-brass-500 dark:bg-brass-300",
  },
  slate: {
    tile: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
    cover: "bg-slate-800 text-slate-50",
    bar: "bg-slate-600 dark:bg-slate-300",
  },
} as const;

export type Tone = keyof typeof TONES;
export const TONE_NAMES = Object.keys(TONES) as Tone[];
export const isTone = (v: string): v is Tone => v in TONES;
export const toneOf = (v: string): Tone => (isTone(v) ? v : "slate");
