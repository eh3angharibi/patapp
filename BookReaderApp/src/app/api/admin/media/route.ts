import { env } from "@/env";
import { MAX_UPLOAD_BYTES } from "@/lib/media";
import { getSession } from "@/server/auth/session";
import { db } from "@/server/db";
import { AdminRuleError } from "@/server/services/admin/errors";
import { storeUpload } from "@/server/services/admin/media";
import { storage } from "@/server/storage";

const error = (message: string, status: number) => Response.json({ error: message }, { status });

async function* chunksOf(stream: ReadableStream<Uint8Array>) {
  const reader = stream.getReader();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return;
      yield value;
    }
  } finally {
    reader.releaseLock();
  }
}

/** Only this site's own pages may upload (cookies alone are not proof of intent). */
function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  let host: string;
  try {
    host = new URL(origin).host;
  } catch {
    return false;
  }
  const allowed = [
    new URL(env.APP_URL).host,
    request.headers.get("x-forwarded-host"),
    request.headers.get("host"),
  ];
  return allowed.includes(host);
}

/**
 * Upload one file for the admin panel. The body is the raw file (not multipart), streamed to
 * storage; the name comes in `X-File-Name` (URI-encoded) and, for audio, the browser-measured
 * length in `X-Duration`. This route is left out of the proxy so large bodies are not buffered.
 */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.user.role !== "admin") return error("دسترسی ندارید", 403);
  if (!sameOrigin(request)) return error("درخواست نامعتبر", 403);

  const declared = Number(request.headers.get("content-length") ?? "") || null;
  if (declared && declared > MAX_UPLOAD_BYTES) return error("فایل بیش از حد بزرگ است", 413);
  if (!request.body) return error("فایلی فرستاده نشد", 400);

  let name = "";
  try {
    name = decodeURIComponent(request.headers.get("x-file-name") ?? "");
  } catch {
    // Keep the name empty; it is only a label.
  }
  const duration = Number(request.headers.get("x-duration"));

  try {
    const row = await storeUpload(db, storage, session.user.id, {
      body: chunksOf(request.body),
      originalName: name,
      durationSec: Number.isFinite(duration) ? duration : null,
      declaredSize: declared,
    });
    return Response.json({ media: row }, { status: 201 });
  } catch (err) {
    if (err instanceof AdminRuleError) return error(err.message, 400);
    throw err;
  }
}
