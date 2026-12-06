import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd());

const { env } = await import("../src/env");
const { runMigrations } = await import("../src/server/db/migrate");

const label = env.DATABASE_URL.startsWith("pglite:") ? env.DATABASE_URL : "postgres";
console.log(`Applying migrations to ${label} ...`);
await runMigrations(env.DATABASE_URL);
console.log("Done.");
