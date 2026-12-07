"use server";

import type { Route } from "next";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { SLUG_RE } from "@/lib/labels";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { markSectionRead, NotReadableError, toggleBookmark } from "@/server/services/learning";

const readInput = z.object({
  contentId: z.uuid(),
  sectionId: z.uuid(),
  slug: z.string().regex(SLUG_RE),
  /** 1-based index of the section to show next; null after the last one. */
  next: z.number().int().positive().nullable(),
  path: z.string().regex(SLUG_RE).optional(),
});

/** Marks the current section as read, then shows the next one or the completion view. */
export async function readSectionAction(input: z.input<typeof readInput>) {
  const parsed = readInput.safeParse(input);
  if (!parsed.success) notFound();
  const { contentId, sectionId, slug, next, path } = parsed.data;
  const { user } = await requireUser();

  try {
    await markSectionRead(db, user.id, contentId, sectionId);
  } catch (err) {
    if (err instanceof NotReadableError) notFound();
    throw err;
  }

  const params = new URLSearchParams();
  if (next) params.set("s", String(next));
  else params.set("done", "1");
  if (path) params.set("path", path);
  redirect(`/read/${slug}?${params}` as Route);
}

export async function toggleBookmarkAction(contentId: string, slug: string) {
  if (!z.uuid().safeParse(contentId).success || !SLUG_RE.test(slug)) notFound();
  const { user } = await requireUser();
  try {
    await toggleBookmark(db, user.id, contentId);
  } catch (err) {
    if (err instanceof NotReadableError) notFound();
    throw err;
  }
  revalidatePath(`/read/${slug}`);
  revalidatePath("/saved");
}
