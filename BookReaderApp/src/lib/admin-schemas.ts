import { z } from "zod";
import { SLUG_RE } from "./labels";
import { TONE_NAMES } from "./tones";
import { TRACK_ICONS } from "./track-icons";

const text = (max: number, label: string) =>
  z.string().trim().max(max, `${label} حداکثر ${max} نویسه است`);

/** Optional slug: empty means "generate one". */
const slug = z
  .string()
  .trim()
  .toLowerCase()
  .max(80, "نشانی حداکثر ۸۰ نویسه است")
  .refine((v) => v === "" || SLUG_RE.test(v), {
    message: "فقط حروف کوچک انگلیسی، عدد و خط تیره؛ مثل cash-flow",
  });

/** A media id from the upload field; empty means "none". */
const mediaId = z
  .union([z.uuid({ message: "فایل نامعتبر است؛ دوباره بارگذاری کنید" }), z.literal("")])
  .transform((v) => v || null)
  .optional();

export const contentInput = z.object({
  coverMediaId: mediaId,
  kind: z.enum(["article", "book_summary"], { message: "نوع را انتخاب کنید" }),
  title: text(200, "عنوان").min(2, "عنوان را بنویسید"),
  slug,
  subtitle: text(200, "زیرعنوان"),
  author: text(120, "نویسنده"),
  excerpt: text(400, "خلاصه کوتاه"),
  level: z.enum(["intro", "intermediate", "advanced"], { message: "سطح را انتخاب کنید" }),
});
export type ContentInput = z.infer<typeof contentInput>;

export const sectionInput = z.object({
  title: text(200, "عنوان بخش").min(1, "عنوان بخش را بنویسید"),
  /** Editor JSON, as a string; sanitized before saving. */
  body: z.string().max(400_000, "متن بخش خیلی طولانی است"),
  imageMediaId: mediaId,
  imageAlt: text(200, "توضیح تصویر").optional(),
  imageCaption: text(300, "زیرنویس تصویر").optional(),
  audioMediaId: mediaId,
  audioTitle: text(200, "عنوان صوت").optional(),
});
export type SectionMediaInput = Pick<
  z.infer<typeof sectionInput>,
  "imageMediaId" | "imageAlt" | "imageCaption" | "audioMediaId" | "audioTitle"
>;

export const trackInput = z.object({
  coverMediaId: mediaId,
  kind: z.enum(["category", "style"], { message: "نوع مسیر را انتخاب کنید" }),
  title: text(120, "عنوان").min(2, "عنوان را بنویسید"),
  slug,
  tagline: text(160, "شعار"),
  description: text(600, "توضیح"),
  icon: z.enum(Object.keys(TRACK_ICONS) as [string, ...string[]], { message: "آیکن نامعتبر است" }),
  tone: z.enum(TONE_NAMES as [string, ...string[]], { message: "رنگ نامعتبر است" }),
});
export type TrackInput = z.infer<typeof trackInput>;

export const stepNoteInput = text(200, "یادداشت");

/** Field errors keyed by input name, first message only. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "_");
    out[key] ??= issue.message;
  }
  return out;
}
