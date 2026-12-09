import "server-only";
import { env } from "@/env";
import { ADMIN_PHONE } from "@/lib/admin-access";
import { db } from "@/server/db";
import { createSmsProvider } from "@/server/sms";
import { createAuth } from "./config";

const devOrigins = ["http://localhost:3000", "http://localhost:3001", "http://localhost:3002"];

export const auth = createAuth({
  db,
  sms: createSmsProvider(env),
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.APP_URL,
  trustedOrigins: env.NODE_ENV === "production" ? [env.APP_URL] : [env.APP_URL, ...devOrigins],
  adminPhones: [ADMIN_PHONE],
  rateLimit: env.NODE_ENV === "production",
});

export type Session = typeof auth.$Infer.Session;
