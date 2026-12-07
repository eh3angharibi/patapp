import "server-only";
import { auth } from "@/server/auth";
import { registerWithPassword } from "@/server/auth/register";
import { db } from "@/server/db";

export { PhoneTakenError } from "@/server/auth/register";

/** Creates an account without SMS. See registerWithPassword for the trust model. */
export function signUpWithPassword(input: { name: string; phone: string; password: string }) {
  return registerWithPassword(auth, db, input);
}
