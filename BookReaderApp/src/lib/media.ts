/** Media rules shared by the upload form (client) and the server. */
export type MediaKind = "image" | "audio";

/** Largest accepted file per kind, in bytes. */
export const MEDIA_LIMITS: Record<MediaKind, number> = {
  image: 5 * 1024 * 1024,
  audio: 80 * 1024 * 1024,
};
export const MAX_UPLOAD_BYTES = Math.max(...Object.values(MEDIA_LIMITS));

/** For `<input type="file" accept>`; the server still checks the file's real bytes. */
export const MEDIA_ACCEPT: Record<MediaKind, string> = {
  image: "image/jpeg,image/png,image/webp",
  audio: "audio/mpeg,audio/mp4,audio/x-m4a,audio/ogg,.mp3,.m4a,.ogg",
};

export const MEDIA_KIND_LABEL: Record<MediaKind, string> = { image: "تصویر", audio: "صوت" };
export const MEDIA_FORMATS: Record<MediaKind, string> = {
  image: "JPG، PNG یا WebP",
  audio: "MP3، M4A یا OGG",
};

/** What the admin UI needs to preview a stored file. */
export type MediaPreview = {
  id: string;
  kind: MediaKind;
  mimeType: string;
  originalName: string | null;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  durationSec: number | null;
};

export const mediaUrl = (id: string) => `/media/${id}`;

const faNumber = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 1 });

/** "۲٫۴ مگابایت", "۸۵۰ کیلوبایت". */
export function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${faNumber.format(bytes / (1024 * 1024))} مگابایت`;
  return `${faNumber.format(Math.max(1, Math.round(bytes / 1024)))} کیلوبایت`;
}

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

/** "۳:۰۵" or "۱:۰۲:۰۹". */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, "0");
  const clock = h > 0 ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
  return clock.replace(/\d/g, (d) => FA_DIGITS[Number(d)]!);
}
