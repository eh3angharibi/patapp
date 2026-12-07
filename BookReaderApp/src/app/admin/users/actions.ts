"use server";

import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import { z } from "zod";
import { toFormState, type FormState } from "@/server/admin/action-state";
import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";
import { setUserBanned, setUserRole } from "@/server/services/admin/users";

const uuid = z.uuid();

export async function setRoleAction(userId: string, role: string): Promise<FormState> {
  if (!uuid.safeParse(userId).success) notFound();
  const { user } = await requireAdmin();
  try {
    await setUserRole(db, user.id, userId, role === "admin" ? "admin" : "user");
  } catch (err) {
    return toFormState(err);
  }
  revalidatePath("/admin/users");
  return { ok: true };
}

export async function setBannedAction(userId: string, banned: boolean): Promise<FormState> {
  if (!uuid.safeParse(userId).success) notFound();
  const { user } = await requireAdmin();
  try {
    await setUserBanned(db, user.id, userId, banned === true);
  } catch (err) {
    return toFormState(err);
  }
  revalidatePath("/admin/users");
  return { ok: true };
}
