/**
 * Unit (book) tones. Each book on the path gets one, so learners can tell units apart
 * at a glance. Class names are literal so Tailwind can see them.
 */
export const TONES = {
  growth: {
    solid: "bg-growth-600 text-white [--edge:var(--color-growth-700)]",
    soft: "bg-growth-100 text-growth-800 dark:bg-growth-900/50 dark:text-growth-200",
    text: "text-growth-700 dark:text-growth-300",
    ring: "[--ring-color:var(--color-growth-400)]",
    gradient: "from-growth-500 to-growth-800",
    bar: "bg-growth-500",
  },
  insight: {
    solid: "bg-insight-600 text-white [--edge:var(--color-insight-700)]",
    soft: "bg-insight-100 text-insight-800 dark:bg-insight-900/50 dark:text-insight-200",
    text: "text-insight-700 dark:text-insight-300",
    ring: "[--ring-color:var(--color-insight-400)]",
    gradient: "from-insight-500 to-insight-800",
    bar: "bg-insight-500",
  },
  streak: {
    solid: "bg-streak-600 text-white [--edge:var(--color-streak-700)]",
    soft: "bg-streak-100 text-streak-800 dark:bg-streak-900/50 dark:text-streak-200",
    text: "text-streak-700 dark:text-streak-300",
    ring: "[--ring-color:var(--color-streak-400)]",
    gradient: "from-streak-500 to-streak-800",
    bar: "bg-streak-500",
  },
  audio: {
    solid: "bg-audio-600 text-white [--edge:var(--color-audio-700)]",
    soft: "bg-audio-100 text-audio-800 dark:bg-audio-900/50 dark:text-audio-200",
    text: "text-audio-700 dark:text-audio-300",
    ring: "[--ring-color:var(--color-audio-400)]",
    gradient: "from-audio-500 to-audio-800",
    bar: "bg-audio-500",
  },
  plum: {
    solid: "bg-plum-600 text-white [--edge:var(--color-plum-700)]",
    soft: "bg-plum-100 text-plum-800 dark:bg-plum-900/50 dark:text-plum-200",
    text: "text-plum-700 dark:text-plum-300",
    ring: "[--ring-color:var(--color-plum-400)]",
    gradient: "from-plum-500 to-plum-800",
    bar: "bg-plum-500",
  },
  xp: {
    solid: "bg-xp-500 text-xp-950 [--edge:var(--color-xp-700)]",
    soft: "bg-xp-100 text-xp-800 dark:bg-xp-900/50 dark:text-xp-200",
    text: "text-xp-700 dark:text-xp-300",
    ring: "[--ring-color:var(--color-xp-400)]",
    gradient: "from-xp-400 to-xp-700",
    bar: "bg-xp-400",
  },
} as const;

export type Tone = keyof typeof TONES;
export const TONE_ORDER: Tone[] = ["growth", "insight", "streak", "audio", "plum", "xp"];
export const toneAt = (index: number): Tone => TONE_ORDER[index % TONE_ORDER.length]!;
