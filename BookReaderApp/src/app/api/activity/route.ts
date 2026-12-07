import { headers } from "next/headers";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { recordActivity } from "@/server/services/learning";

/** Heartbeat from an open app tab; credits time spent (see `recordActivity`). */
export async function POST() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return new Response(null, { status: 401 });
  await recordActivity(db, session.user.id);
  return new Response(null, { status: 204 });
}
