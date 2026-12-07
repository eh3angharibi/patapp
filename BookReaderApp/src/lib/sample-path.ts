import type { NodeKind, NodeState } from "@/components/learn/path-node";
import type { Tone } from "./tones";

/*
 * Sample content for the design preview. Phase 2 replaces it with data from the database.
 */
export type SampleUnit = {
  title: string;
  author: string;
  subtitle: string;
  tone: Tone;
  nodes: { kind: NodeKind; state: NodeState; title: string }[];
};

export const sampleUnits: SampleUnit[] = [
  {
    title: "عادت‌های اتمی",
    author: "جیمز کلیر",
    subtitle: "تغییرهای کوچک، نتیجه‌های بزرگ",
    tone: "growth",
    nodes: [
      { kind: "read", state: "done", title: "قانون یک درصد" },
      { kind: "listen", state: "done", title: "هویت پیش از هدف" },
      { kind: "quiz", state: "done", title: "آزمونک فصل ۱" },
      { kind: "read", state: "current", title: "چهار قانون تغییر رفتار" },
      { kind: "review", state: "locked", title: "مرور" },
      { kind: "reward", state: "locked", title: "صندوق جایزه" },
    ],
  },
  {
    title: "کار عمیق",
    author: "کال نیوپورت",
    subtitle: "تمرکز در دنیای پرحواس‌پرتی",
    tone: "insight",
    nodes: [
      { kind: "read", state: "locked", title: "ارزش تمرکز" },
      { kind: "listen", state: "locked", title: "چهار فلسفه کار عمیق" },
      { kind: "quiz", state: "locked", title: "آزمونک" },
      { kind: "read", state: "locked", title: "آیین‌های تمرکز" },
      { kind: "reward", state: "locked", title: "صندوق جایزه" },
    ],
  },
  {
    title: "مدیر یک‌دقیقه‌ای",
    author: "کن بلانچارد",
    subtitle: "هدف‌گذاری، تحسین و اصلاح در یک دقیقه",
    tone: "streak",
    nodes: [
      { kind: "read", state: "locked", title: "هدف یک‌دقیقه‌ای" },
      { kind: "quiz", state: "locked", title: "آزمونک" },
      { kind: "reward", state: "locked", title: "صندوق جایزه" },
    ],
  },
];

export const sampleStats = {
  streakDays: 12,
  activeToday: true,
  xp: 1340,
  dailyGoalMinutes: 15,
  minutesToday: 9,
};

export const sampleTopics = [
  "رهبری",
  "مدیریت زمان",
  "انگیزش",
  "تصمیم‌گیری",
  "مذاکره",
  "هوش هیجانی",
  "استراتژی",
  "مدیریت تیم",
  "ارتباطات",
  "خودشناسی",
];
