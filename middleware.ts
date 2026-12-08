import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "pr_admin_session";

/**
 * Admin route gate (WEB_SPEC §4.2): no session → /login; password verified but
 * MFA outstanding → /mfa. Server components / the API must re-check roles —
 * this is the first line of defence, not the only one.
 */
export function middleware(req: NextRequest) {
  const stage = req.cookies.get(SESSION_COOKIE)?.value;
  const { pathname } = req.nextUrl;

  if (pathname === "/login") return NextResponse.next();
  if (pathname === "/mfa") {
    return stage === "pending" || stage === "mfa"
      ? NextResponse.next()
      : NextResponse.redirect(new URL("/login", req.url));
  }

  if (!stage) return NextResponse.redirect(new URL("/login", req.url));
  if (stage !== "mfa") return NextResponse.redirect(new URL("/mfa", req.url));
  return NextResponse.next();
}

export const config = {
  // Everything except Next internals and static files.
  matcher: ["/((?!_next/|api/|favicon|.*\\.[a-z0-9]+$).*)"],
};
