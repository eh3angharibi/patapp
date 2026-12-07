/**
 * Loads the sample catalog (articles, book summaries, paths).
 * Usage: npm run db:seed   (stop the dev server first when using PGlite)
 */
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd());

const { env } = await import("../src/env");
const { openDatabase } = await import("../src/server/db/client");
const { seedCatalog } = await import("../src/server/seed");

const conn = openDatabase(env.DATABASE_URL);
try {
  const result = await seedCatalog(conn.db);
  console.log(`Seeded ${result.contents} contents and ${result.tracks} tracks.`);
} finally {
  await conn.close();
}
