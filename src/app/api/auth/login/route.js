import { NextResponse } from "next/server";
import {
  createSignedSession,
  hasAuthConfiguration,
  SESSION_COOKIE_NAME,
  SESSION_DURATION_SECONDS,
  verifyAppPasscode,
} from "@/lib/auth";

const rateWindowMs = 60 * 1000;
const maxAttempts = 5;
const attemptsByIp = new Map();

function getClientIp(request) {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

function checkRateLimit(ip) {
  const now = Date.now();
  for (const [address, entry] of attemptsByIp) {
    if (entry.resetAt <= now) attemptsByIp.delete(address);
  }

  const entry = attemptsByIp.get(ip);
  if (!entry || entry.resetAt <= now) {
    attemptsByIp.set(ip, { count: 1, resetAt: now + rateWindowMs });
    return { allowed: true };
  }

  if (entry.count >= maxAttempts) {
    return {
      allowed: false,
      retryAfter: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }

  entry.count += 1;
  return { allowed: true };
}

export async function POST(request) {
  const ip = getClientIp(request);
  const rateResult = checkRateLimit(ip);
  if (!rateResult.allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Wait a minute and try again." },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store",
          "Retry-After": String(rateResult.retryAfter),
        },
      },
    );
  }

  if (!hasAuthConfiguration()) {
    return NextResponse.json(
      {
        error:
          "Staff sign-in is not configured. Set APP_PASSCODE and a SESSION_SECRET of at least 32 bytes on the server.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Enter the staff passcode to continue." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  if (
    !payload ||
    typeof payload !== "object" ||
    Array.isArray(payload) ||
    typeof payload.passcode !== "string" ||
    payload.passcode.length > 256 ||
    Object.keys(payload).some((key) => key !== "passcode")
  ) {
    return NextResponse.json(
      { error: "Enter the staff passcode to continue." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  if (!verifyAppPasscode(payload.passcode)) {
    return NextResponse.json(
      { error: "That passcode is not correct." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  attemptsByIp.delete(ip);
  const { token, expiresAt } = createSignedSession();
  const response = NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } },
  );
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
    expires: new Date(expiresAt),
  });
  return response;
}
