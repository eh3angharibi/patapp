import { getSession } from "@/server/auth/session";
import { db } from "@/server/db";
import { parseRange } from "@/server/media/range";
import { getViewableMedia } from "@/server/services/admin/media";
import { storage } from "@/server/storage";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Serves an uploaded file to a signed-in user who may see it (see `getViewableMedia`).
 * Supports byte ranges, so audio can seek. A file never changes under its id, so it is cached.
 */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID_RE.test(id)) return new Response(null, { status: 404 });
  const session = await getSession();
  if (!session) return new Response(null, { status: 401 });
  const file = await getViewableMedia(db, id, session.user);
  if (!file) return new Response(null, { status: 404 });

  const etag = `"${file.id}"`;
  const headers = new Headers({
    "Content-Type": file.mimeType,
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, max-age=31536000, immutable",
    ETag: etag,
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; sandbox",
    "Content-Disposition": "inline",
  });
  if (request.headers.get("if-none-match") === etag) {
    return new Response(null, { status: 304, headers });
  }

  const size = file.sizeBytes;
  const range = parseRange(request.headers.get("range"), size);
  if (range === "invalid") {
    headers.set("Content-Range", `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }
  if (range) {
    headers.set("Content-Range", `bytes ${range.start}-${range.end}/${size}`);
    headers.set("Content-Length", String(range.end - range.start + 1));
    return new Response(storage.open(file.storageKey, range), { status: 206, headers });
  }
  headers.set("Content-Length", String(size));
  return new Response(storage.open(file.storageKey), { status: 200, headers });
}
