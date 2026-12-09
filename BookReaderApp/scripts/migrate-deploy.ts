/**
 * Migration entry for the deployed container. CI bundles it with esbuild into
 * `migrate/migrate.mjs` next to the standalone server, with the SQL files in `migrate/migrations`.
 * Unlike `scripts/migrate.ts` it reads only DATABASE_URL and STORAGE_DIR from the real environment.
 *
 * After the migrations it adds the sample content (articles, book summaries, paths and test
 * images) once; later starts skip it. See src/server/seed/sample.ts.
 */
import { openDatabase } from "../src/server/db/client";
import { runMigrations } from "../src/server/db/migrate";
import { seedSampleContentOnce } from "../src/server/seed/sample";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");
const storageDir = process.env.STORAGE_DIR;
if (!storageDir) throw new Error("STORAGE_DIR is not set");

console.log("Applying migrations ...");
await runMigrations(url);
console.log("Migrations done.");

const conn = openDatabase(url);
try {
  await seedSampleContentOnce(conn.db, storageDir);
} catch (error) {
  // Sample content is a convenience: a failure here must not keep the app from starting.
  console.error("Adding sample content failed:", error);
} finally {
  await conn.close();
}
