import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/session";

const PROTECTED_PAGE_PREFIX = "/dashboard";
const PROTECTED_API_PREFIXES = [
  "/api/purchasing",
  "/api/logistik",
  "/api/material-request",
  "/api/project-summary",
];

/**
 * Layer 1 (Edge): Memastikan ada session cookie valid.
 * Otorisasi granular (RBAC + status aktif akun) WAJIB tetap diperiksa
 * di masing-masing API route handler via `requirePermission()`.
 */
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isProtectedApi = PROTECTED_API_PREFIXES.some((p) => pathname.startsWith(p));
  const isProtectedPage = pathname.startsWith(PROTECTED_PAGE_PREFIX);

  if (!isProtectedApi && !isProtectedPage) return NextResponse.next();

  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  if (!session) {
    if (isProtectedApi) {
      return NextResponse.json(
        { error: "Unauthorized: session tidak valid atau telah berakhir." },
        { status: 401 }
      );
    }
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/api/purchasing/:path*",
    "/api/logistik/:path*",
    "/api/material-request/:path*",
    "/api/project-summary/:path*",
  ],
};
