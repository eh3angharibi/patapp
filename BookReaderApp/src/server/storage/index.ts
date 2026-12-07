import "server-only";
import { env } from "@/env";
import { createLocalStorage } from "./local";

export type { Storage } from "./types";

/** The app's file store. Local disk for now; an S3-compatible driver plugs in here. */
export const storage = createLocalStorage(env.STORAGE_DIR);
