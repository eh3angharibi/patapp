import "server-only";
import { eq, sql } from "drizzle-orm";
import { db } from "@/server/db";
import { users } from "@/server/db/schema";

/** Saves the name chosen after the first sign-in and marks the profile as complete. */
export async function completeProfile(userId: string, name: string) {
  await db.update(users).set({ name, profileCompleted: true }).where(eq(users.id, userId));
}

/** Whether the first-run intro is done, and the role models the user picked there. */
export async function getOnboarding(userId: string) {
  const [row] = await db
    .select({ onboardedAt: users.onboardedAt, roleModels: users.roleModels })
    .from(users)
    .where(eq(users.id, userId));
  return { onboarded: Boolean(row?.onboardedAt), roleModels: row?.roleModels ?? [] };
}

/** Finishes the intro (or saves changed picks): stores the role models, already cleaned. */
export async function saveOnboarding(userId: string, roleModels: string[]) {
  await db
    .update(users)
    .set({ roleModels, onboardedAt: sql`coalesce(${users.onboardedAt}, now())` })
    .where(eq(users.id, userId));
}
