"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { toFormState, type FormState } from "@/server/admin/action-state";
import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";
import { setRoleModelPhoto } from "@/server/services/role-models";

const photo = z.union([z.literal(""), z.uuid()]);

/** Saves (or, when the field is empty, removes) one role model's photo. */
export async function saveRoleModelPhotoAction(
  id: string,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireAdmin();
  const parsed = photo.safeParse(formData.get("photo") ?? "");
  if (!parsed.success) return { errors: { photo: "فایل تصویر معتبر نیست" } };
  try {
    await setRoleModelPhoto(db, user.id, id, parsed.data || null);
  } catch (err) {
    return toFormState(err);
  }
  revalidatePath("/", "layout");
  return { ok: true };
}
