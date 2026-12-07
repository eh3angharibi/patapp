import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/server/db";
import { rateLimits } from "@/server/db/schema";

/**
 * Fixed-window counter in Postgres, shared by all server instances.
 * Returns true if the call is allowed. Keys must be namespaced (e.g. `signup:<ip>`)
 * because Better Auth keeps its own counters in the same table.
 */
export async function hitRateLimit(key: string, windowSec: number, max: number): Promise<boolean> {
  const now = Date.now();
  const windowMs = windowSec * 1000;
  const [row] = await db
    .insert(rateLimits)
    .values({ id: key, key, count: 1, lastRequest: now })
    .onConflictDoUpdate({
      target: rateLimits.key,
      set: {
        count: sql`case when ${now} - ${rateLimits.lastRequest} >= ${windowMs} then 1 else ${rateLimits.count} + 1 end`,
        lastRequest: sql`case when ${now} - ${rateLimits.lastRequest} >= ${windowMs} then ${now} else ${rateLimits.lastRequest} end`,
      },
    })
    .returning({ count: rateLimits.count });
  return (row?.count ?? 1) <= max;
}

/** Best-effort client IP from proxy headers. */
export function clientIp(h: Headers): string {
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
}
