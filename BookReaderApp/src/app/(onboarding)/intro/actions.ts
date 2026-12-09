"use server";

import type { Route } from "next";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cleanRoleModels } from "@/lib/role-models";
import { requireUser } from "@/server/auth/session";
import { saveOnboarding } from "@/server/services/users";

/** Saves the picked role models and finishes the intro. */
export async function saveRoleModelsAction(ids: unknown, from: "intro" | "profile") {
  const { user } = await requireUser();
  await saveOnboarding(user.id, cleanRoleModels(Array.isArray(ids) ? ids : []));
  revalidatePath("/", "layout");
  redirect((from === "profile" ? "/profile" : "/") as Route);
}
