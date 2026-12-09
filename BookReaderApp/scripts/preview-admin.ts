/**
 * Makes sure the local preview has a demo admin that can sign in with mobile + password.
 * Run by `npm run preview` (before the server starts: PGlite allows one process at a time).
 *
 * Credentials live in .data/preview-admin.txt (git-ignored). The password is generated on the
 * first run and reused afterwards; edit the file and run the preview again to change it.
 * Refuses to run against anything but a local PGlite preview database.
 */
import { randomBytes, randomUUID } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd());

const { and, eq } = await import("drizzle-orm");
const { hashPassword } = await import("better-auth/crypto");
const { env } = await import("../src/env");
const { openDatabase } = await import("../src/server/db/client");
const { accounts, users } = await import("../src/server/db/schema");
const { placeholderEmail } = await import("../src/server/auth/config");
const { ADMIN_PHONE } = await import("../src/lib/admin-access");

if (!env.LOCAL_PREVIEW || !env.DATABASE_URL.startsWith("pglite:")) {
  console.error("preview-admin only runs for the local preview database.");
  process.exit(1);
}

const FILE = path.resolve(".data/preview-admin.txt");
const PHONE = ADMIN_PHONE;
const NAME = "مدیر نمونه";

const saved = existsSync(FILE) ? readFileSync(FILE, "utf8") : "";
const password =
  /^password:\s*(\S{8,})\s*$/m.exec(saved)?.[1] ?? `Pat-${randomBytes(5).toString("hex")}`;

writeFileSync(
  FILE,
  [
    "پات — دسترسی نسخه پیش‌نمایش (npm run preview)",
    `address: ${env.APP_URL}/login  ->  «ورود با رمز عبور»`,
    `mobile: ${PHONE}`,
    `password: ${password}`,
    "role: admin (پنل مدیریت: /admin)",
    "",
  ].join("\n"),
);

const { db, close } = openDatabase(env.DATABASE_URL);
try {
  const hash = await hashPassword(password);
  await db.transaction(async (tx) => {
    let [user] = await tx.select({ id: users.id }).from(users).where(eq(users.phoneNumber, PHONE));
    if (user) {
      await tx
        .update(users)
        .set({
          role: "admin",
          banned: false,
          phoneNumberVerified: true,
          unverifiedSignup: false,
          profileCompleted: true,
        })
        .where(eq(users.id, user.id));
    } else {
      [user] = await tx
        .insert(users)
        .values({
          id: randomUUID(),
          name: NAME,
          email: placeholderEmail(PHONE),
          phoneNumber: PHONE,
          phoneNumberVerified: true,
          role: "admin",
          profileCompleted: true,
        })
        .returning({ id: users.id });
    }
    const credential = and(eq(accounts.userId, user!.id), eq(accounts.providerId, "credential"));
    const [account] = await tx.select({ id: accounts.id }).from(accounts).where(credential);
    if (account) {
      await tx.update(accounts).set({ password: hash }).where(eq(accounts.id, account.id));
    } else {
      await tx.insert(accounts).values({
        id: randomUUID(),
        userId: user!.id,
        providerId: "credential",
        accountId: user!.id,
        password: hash,
      });
    }
  });
  console.log(`Demo admin ready (${PHONE}); credentials in .data/preview-admin.txt`);
} finally {
  await close();
}
