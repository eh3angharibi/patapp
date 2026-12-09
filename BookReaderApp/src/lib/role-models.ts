import type { Tone } from "./tones";

/**
 * Well-known managers a new user can pick as role models in the intro. Each points at the
 * management-style tracks (by slug) they are widely associated with; the picks reorder the
 * home screen's suggestions. Edit freely: ids are stored per user, so keep an id once used
 * (remove an entry rather than renaming its id).
 */
export type RoleModel = {
  id: string;
  name: string;
  /** One short line: what they are known for. */
  role: string;
  origin: "iran" | "global";
  /** Style track slugs, strongest first. */
  styles: string[];
  tone: Tone;
};

export const ROLE_MODELS: RoleModel[] = [
  // ── Iranian (and of Iranian origin) ──
  {
    id: "dara-khosrowshahi",
    name: "دارا خسروشاهی",
    role: "مدیرعامل اوبر",
    origin: "iran",
    styles: ["transformational", "participative"],
    tone: "navy",
  },
  {
    id: "anousheh-ansari",
    name: "انوشه انصاری",
    role: "کارآفرین، مدیرعامل بنیاد ایکس‌پرایز",
    origin: "iran",
    styles: ["transformational", "coaching"],
    tone: "wine",
  },
  {
    id: "pierre-omidyar",
    name: "پیر امیدیار",
    role: "بنیان‌گذار ای‌بی",
    origin: "iran",
    styles: ["servant", "participative"],
    tone: "teal",
  },
  {
    id: "mahmoud-khayami",
    name: "محمود خیامی",
    role: "بنیان‌گذار ایران‌ناسیونال",
    origin: "iran",
    styles: ["situational", "transformational"],
    tone: "brass",
  },
  {
    id: "habib-sabet",
    name: "حبیب ثابت",
    role: "کارآفرین، بنیان‌گذار نخستین تلویزیون ایران",
    origin: "iran",
    styles: ["transformational", "situational"],
    tone: "olive",
  },
  // ── Global ──
  {
    id: "satya-nadella",
    name: "ساتیا نادلا",
    role: "مدیرعامل مایکروسافت",
    origin: "global",
    styles: ["coaching", "servant"],
    tone: "teal",
  },
  {
    id: "steve-jobs",
    name: "استیو جابز",
    role: "هم‌بنیان‌گذار اپل",
    origin: "global",
    styles: ["transformational"],
    tone: "slate",
  },
  {
    id: "indra-nooyi",
    name: "ایندرا نویی",
    role: "مدیرعامل پیشین پپسیکو",
    origin: "global",
    styles: ["transformational", "participative"],
    tone: "wine",
  },
  {
    id: "herb-kelleher",
    name: "هرب کلهر",
    role: "بنیان‌گذار ساوت‌وست ایرلاینز",
    origin: "global",
    styles: ["servant"],
    tone: "brass",
  },
  {
    id: "bill-campbell",
    name: "بیل کمبل",
    role: "مربی مدیران سیلیکون‌ولی",
    origin: "global",
    styles: ["coaching"],
    tone: "olive",
  },
  {
    id: "ricardo-semler",
    name: "ریکاردو سملر",
    role: "مدیرعامل پیشین سملکو",
    origin: "global",
    styles: ["participative"],
    tone: "navy",
  },
  {
    id: "jack-welch",
    name: "جک ولش",
    role: "مدیرعامل پیشین جنرال الکتریک",
    origin: "global",
    styles: ["situational"],
    tone: "slate",
  },
];

const BY_ID = new Map(ROLE_MODELS.map((m) => [m.id, m]));

export const roleModel = (id: string) => BY_ID.get(id);

/** Keeps only known ids, without duplicates. */
export function cleanRoleModels(ids: unknown[]): string[] {
  return [...new Set(ids.filter((v): v is string => typeof v === "string" && BY_ID.has(v)))];
}

/**
 * Style weights from picked role models: a model's first style counts 2, the rest 1.
 * Returns style slugs, best match first; empty when nothing was picked.
 */
export function preferredStyles(ids: string[]): string[] {
  const score = new Map<string, number>();
  for (const id of ids) {
    BY_ID.get(id)?.styles.forEach((slug, i) =>
      score.set(slug, (score.get(slug) ?? 0) + (i === 0 ? 2 : 1)),
    );
  }
  return [...score.entries()].sort((a, b) => b[1] - a[1]).map(([slug]) => slug);
}

/**
 * Two-letter monogram for the avatar circle, e.g. «س ن» for «ساتیا نادلا». A thin
 * space keeps the letters apart, so pairs like «پ ا» don't read as a word.
 */
const THIN_SPACE = " ";

export function monogram(name: string) {
  const parts = name.trim().split(/\s+/);
  return parts.length > 1 ? [parts[0]![0], parts.at(-1)![0]].join(THIN_SPACE) : name.slice(0, 1);
}
