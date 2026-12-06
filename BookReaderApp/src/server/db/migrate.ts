import { migrate as migratePglite } from "drizzle-orm/pglite/migrator";
import { migrate as migratePostgres } from "drizzle-orm/postgres-js/migrator";
import type { PgliteDatabase } from "drizzle-orm/pglite";
import { fileURLToPath } from "node:url";
import { openDatabase, type Db } from "./client";

export const migrationsFolder = fileURLToPath(new URL("./migrations", import.meta.url));

/** Applies all pending migrations to the database at `url`. */
export async function runMigrations(url: string, db?: Db) {
  const conn = db ? null : openDatabase(url);
  const target = db ?? conn!.db;
  try {
    if (url.startsWith("pglite:")) {
      await migratePglite(target as unknown as PgliteDatabase, { migrationsFolder });
    } else {
      await migratePostgres(target, { migrationsFolder });
    }
  } finally {
    await conn?.close();
  }
}
