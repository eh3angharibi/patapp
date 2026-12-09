import "server-only";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { isAdminUser } from "@/lib/admin-access";
import { auth, type Session } from "./index";

/** Current session, read once per request. Null when signed out, banned or expired. */
export const getSession = cache(async (): Promise<Session | null> => {
  return auth.api.getSession({ headers: await headers() });
});

/**
 * For pages and actions that need a signed-in user with a finished profile.
 * The session is validated against the database, so bans and role changes apply at once.
 */
export async function requireUser(): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!session.user.profileCompleted) redirect("/welcome");
  return session;
}

/**
 * For admin pages and actions. Only the verified ADMIN_PHONE account passes; everyone else
 * gets a 404, so admin URLs are not revealed.
 */
export async function requireAdmin(): Promise<Session> {
  const session = await requireUser();
  if (!isAdminUser(session.user)) notFound();
  return session;
}
