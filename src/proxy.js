import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  verifySignedSession,
} from "@/lib/auth";

export function proxy(request) {
  const { pathname, search } = request.nextUrl;
  const isAuthRoute =
    pathname === "/api/auth" || pathname.startsWith("/api/auth/");

  if (isAuthRoute) return NextResponse.next();

  const session = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const isAuthenticated = verifySignedSession(session);

  if (pathname === "/login") {
    return isAuthenticated
      ? NextResponse.redirect(new URL("/", request.url))
      : NextResponse.next();
  }

  if (isAuthenticated) return NextResponse.next();

  if (pathname === "/api" || pathname.startsWith("/api/")) {
    return NextResponse.json(
      { error: "Authentication required." },
      {
        status: 401,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg).*)"],
};
