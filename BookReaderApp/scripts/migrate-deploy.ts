/**
 * Migration entry for the deployed container. CI bundles it with esbuild into
 * `migrate/migrate.mjs` next to the standalone server, with the SQL files in `migrate/migrations`.
 * Unlike `scripts/migrate.ts` it reads only DATABASE_URL from the real environment.
 */
import { runMigrations } from "../src/server/db/migrate";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");

console.log("Applying migrations ...");
await runMigrations(url);
console.log("Migrations done.");
