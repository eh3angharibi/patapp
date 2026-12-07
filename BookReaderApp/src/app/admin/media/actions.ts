"use server";

import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import { z } from "zod";
import { toFormState, type FormState } from "@/server/admin/action-state";
import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";
import { deleteMedia } from "@/server/services/admin/media";
import { storage } from "@/server/storage";

export async function deleteMediaAction(id: string): Promise<FormState> {
  if (!z.uuid().safeParse(id).success) notFound();
  const { user } = await requireAdmin();
  try {
    await deleteMedia(db, storage, user.id, id);
  } catch (err) {
    return toFormState(err);
  }
  revalidatePath("/admin/media");
  return { ok: true };
}
