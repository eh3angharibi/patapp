import { z } from "zod";

/**
 * Server environment, validated once at startup.
 * Do not import from client components.
 */
const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  /**
   * Postgres connection string (postgres://...), or `pglite:<dir>` / `pglite:memory`
   * for the embedded dev database that needs no install.
   */
  DATABASE_URL: z.string().min(1).default("pglite:./.data/pglite"),
  /** Public origin of the app, used for absolute links and auth callbacks. */
  APP_URL: z.url().default("http://localhost:3000"),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`);
  throw new Error(`Invalid environment variables:\n${issues.join("\n")}`);
}

if (parsed.data.NODE_ENV === "production" && parsed.data.DATABASE_URL.startsWith("pglite:")) {
  throw new Error("DATABASE_URL must point to a real Postgres server in production.");
}

export const env = parsed.data;
