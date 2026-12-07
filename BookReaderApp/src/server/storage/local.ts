import "server-only";
import { createReadStream, createWriteStream } from "node:fs";
import { mkdir, rename, rm } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { STORAGE_KEY_RE, type Storage } from "./types";

/** Files on the server's disk under `root`, outside `public`: only the media route serves them. */
export function createLocalStorage(root: string): Storage {
  const base = path.resolve(root);

  function locate(key: string) {
    if (!STORAGE_KEY_RE.test(key)) throw new Error(`Invalid storage key: ${key}`);
    const full = path.resolve(base, key);
    if (!full.startsWith(base + path.sep)) throw new Error(`Storage key escapes root: ${key}`);
    return full;
  }

  return {
    async save(key, chunks) {
      const full = locate(key);
      await mkdir(path.dirname(full), { recursive: true });
      const tmp = `${full}.part`;
      try {
        await pipeline(Readable.from(chunks), createWriteStream(tmp, { flags: "wx" }));
        await rename(tmp, full);
      } catch (err) {
        await rm(tmp, { force: true });
        throw err;
      }
    },
    open(key, range) {
      const stream = createReadStream(locate(key), range);
      return Readable.toWeb(stream) as ReadableStream<Uint8Array>;
    },
    async remove(key) {
      await rm(locate(key), { force: true });
    },
  };
}
