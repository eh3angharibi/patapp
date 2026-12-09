import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

/** Paths reachable without signing in. */
const PUBLIC_PATHS = ["/login", "/landing", "/api/auth", "/api/health"];

/** The design-system reference page; it is not served in production. */
if (process.env.NODE_ENV !== "production") PUBLIC_PATHS.push("/design");

/**
 * Optimistic check only: it sees whether a session cookie exists, not whether it is valid.
 * Real authorization happens in pages and actions via requireUser / requireAdmin.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return NextResponse.next();
  }

  if (!getSessionCookie(request)) {
    // Signed-out visitors to the home page see the landing page; signed-in users get the app.
    if (pathname === "/") return NextResponse.rewrite(new URL("/landing", request.url));
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  // Skip Next internals and static files. The upload route is skipped too: proxy buffers request
  // bodies (10MB by default) and would cut large audio files; that route checks access itself.
  matcher: [
    "/((?!_next/|favicon.ico|api/admin/media$|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|woff2?|mp3|m4a)$).*)",
  ],
};
