/** Persian non-fiction reads at roughly this many words per minute. */
const WORDS_PER_MINUTE = 180;

/** Estimated reading time in whole minutes (at least 1). */
export function readMinutes(text: string) {
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}
