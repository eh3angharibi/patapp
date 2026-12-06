import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { users } from "@/server/db/schema";

/** Saves the name chosen after the first sign-in and marks the profile as complete. */
export async function completeProfile(userId: string, name: string) {
  await db.update(users).set({ name, profileCompleted: true }).where(eq(users.id, userId));
}
