import { mkdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { drizzle as drizzlePostgres, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export type Db = PostgresJsDatabase<typeof schema>;

type Connection = { db: Db; close: () => Promise<void> };

/**
 * Opens a database from a connection string.
 * `pglite:<dir>` and `pglite:memory` use embedded Postgres (dev and tests);
 * anything else is treated as a real Postgres URL.
 * Both drivers expose the same Drizzle query API, so callers only see `Db`.
 */
export function openDatabase(url: string): Connection {
  if (url.startsWith("pglite:")) {
    const target = url.slice("pglite:".length);
    if (target !== "memory") mkdirSync(target, { recursive: true });
    const client = new PGlite(target === "memory" ? undefined : target);
    const db = drizzlePglite({ client, schema, casing: "snake_case" });
    return { db: db as unknown as Db, close: () => client.close() };
  }

  const client = postgres(url, { max: 10 });
  const db = drizzlePostgres({ client, schema, casing: "snake_case" });
  return { db, close: () => client.end() };
}
