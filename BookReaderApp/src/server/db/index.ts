import "server-only";
import { env } from "@/env";
import { openDatabase, type Db } from "./client";

export type { Db } from "./client";
export * as schema from "./schema";

// One connection per server process, reused across hot reloads in development.
const globalForDb = globalThis as unknown as { __db?: ReturnType<typeof openDatabase> };

export const db: Db = (globalForDb.__db ??= openDatabase(env.DATABASE_URL)).db;
