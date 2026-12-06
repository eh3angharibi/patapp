/**
 * Gives (or removes) the admin role for an existing user.
 *
 *   npm run user:role -- 09123456789          -> admin
 *   npm run user:role -- 09123456789 user     -> regular user
 *
 * With the embedded dev database, stop `npm run dev` first: PGlite allows one process at a time.
 * New admins can also be created by listing their mobile in ADMIN_PHONES before they sign up.
 */
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd());

const { eq } = await import("drizzle-orm");
const { env } = await import("../src/env");
const { openDatabase } = await import("../src/server/db/client");
const { users, sessions } = await import("../src/server/db/schema");
const { normalizeIranianMobile } = await import("../src/lib/persian");

const [rawPhone, rawRole = "admin"] = process.argv.slice(2);
const phone = normalizeIranianMobile(rawPhone ?? "");
if (!phone || (rawRole !== "admin" && rawRole !== "user")) {
  console.error("Usage: npm run user:role -- <mobile> [admin|user]");
  process.exit(1);
}

const { db, close } = openDatabase(env.DATABASE_URL);
try {
  const [user] = await db
    .update(users)
    .set({ role: rawRole })
    .where(eq(users.phoneNumber, phone))
    .returning({ id: users.id, name: users.name });
  if (!user) {
    console.error(`No user with mobile ${phone}. They must sign in once first.`);
    process.exitCode = 1;
  } else {
    // Sessions are re-read from the database, so the change applies on the next request;
    // signing them out as well makes a demotion take effect immediately everywhere.
    if (rawRole === "user") await db.delete(sessions).where(eq(sessions.userId, user.id));
    console.log(`${user.name} (${phone}) is now ${rawRole}.`);
  }
} finally {
  await close();
}
