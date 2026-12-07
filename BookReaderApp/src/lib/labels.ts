export const KIND_LABEL = { article: "مقاله", book_summary: "خلاصه کتاب" } as const;
export const LEVEL_LABEL = {
  intro: "مقدماتی",
  intermediate: "متوسط",
  advanced: "پیشرفته",
} as const;
export const TRACK_KIND_LABEL = { category: "دسته‌بندی", style: "سبک مدیریتی" } as const;

export type ContentKind = keyof typeof KIND_LABEL;
export type ContentLevel = keyof typeof LEVEL_LABEL;

/** Track and content slugs: lowercase latin, digits and dashes. */
export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
