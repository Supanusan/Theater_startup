/**
 * middleware.ts
 * Next.js Middleware — protects admin and user-only routes.
 *
 * Uses BetterAuth server-side session validation.
 * MUST run in Node.js runtime (required for DB-backed checks in Next.js 15).
 */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Fetch the current session from BetterAuth
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  // ── Admin route protection ──────────────────────────────────────────
  if (pathname.startsWith("/admin")) {
    if (!session) {
      // Not logged in → redirect to login
      return NextResponse.redirect(new URL("/login", request.url));
    }
    if (session.user?.role !== "admin") {
      // Logged in but not an admin → redirect to home
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  // ── Authenticated user route protection ─────────────────────────────
  if (
    pathname.startsWith("/my-bookings") ||
    pathname.startsWith("/booking")
  ) {
    if (!session) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/my-bookings/:path*", "/booking/:path*"],
  // Required in Next.js 15 for DB-backed session validation in middleware
  runtime: "nodejs",
};
