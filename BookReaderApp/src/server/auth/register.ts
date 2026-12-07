import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import type { Db } from "@/server/db/client";
import { accounts, users } from "@/server/db/schema";
import { placeholderEmail, type Auth } from "./config";

export class PhoneTakenError extends Error {
  constructor() {
    super("PHONE_TAKEN");
  }
}

/**
 * Simple sign-up: creates an account from name + mobile + password without SMS.
 * Inputs must already be validated and the mobile normalized (09xxxxxxxxx).
 *
 * Better Auth's phone plugin refuses to store a number that was not verified by SMS,
 * so the rows are written here directly. The account is marked `unverifiedSignup` and
 * always gets the `user` role; when the number is later verified by SMS, the verifier
 * takes the account over (see callbackOnVerification in config.ts).
 */
export async function registerWithPassword(
  auth: Auth,
  db: Db,
  input: { name: string; phone: string; password: string },
) {
  const ctx = await auth.$context;
  const passwordHash = await ctx.password.hash(input.password);
  const id = randomUUID();

  try {
    await db.transaction(async (tx) => {
      await tx.insert(users).values({
        id,
        name: input.name,
        email: placeholderEmail(input.phone),
        phoneNumber: input.phone,
        phoneNumberVerified: false,
        role: "user",
        profileCompleted: true,
        unverifiedSignup: true,
      });
      await tx.insert(accounts).values({
        id: randomUUID(),
        userId: id,
        providerId: "credential",
        accountId: id,
        password: passwordHash,
      });
    });
  } catch (error) {
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.phoneNumber, input.phone));
    if (existing) throw new PhoneTakenError();
    throw error;
  }
  return { id };
}
