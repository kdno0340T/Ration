import "server-only";
import {
  createHash,
  createHmac,
  timingSafeEqual,
} from "node:crypto";

export const SESSION_COOKIE_NAME = "ration_session";
export const SESSION_DURATION_SECONDS = 12 * 60 * 60;

const minimumSecretBytes = 32;
const signatureBytes = 32;

export function hasAuthConfiguration() {
  const passcode = process.env.APP_PASSCODE;
  const secret = process.env.SESSION_SECRET;
  return (
    typeof passcode === "string" &&
    passcode.length > 0 &&
    typeof secret === "string" &&
    Buffer.byteLength(secret, "utf8") >= minimumSecretBytes
  );
}

export function verifyAppPasscode(candidate) {
  if (
    !hasAuthConfiguration() ||
    typeof candidate !== "string" ||
    candidate.length > 256
  ) {
    return false;
  }

  const expected = createHash("sha256")
    .update(process.env.APP_PASSCODE, "utf8")
    .digest();
  const provided = createHash("sha256").update(candidate, "utf8").digest();
  return timingSafeEqual(expected, provided);
}

function signExpiry(expiresAt) {
  return createHmac("sha256", process.env.SESSION_SECRET)
    .update(`ration-session:v1:${expiresAt}`, "utf8")
    .digest();
}

export function createSignedSession(now = Date.now()) {
  if (!hasAuthConfiguration()) {
    throw new Error("Staff passcode authentication is not configured.");
  }

  const expiresAt = now + SESSION_DURATION_SECONDS * 1000;
  const signature = signExpiry(expiresAt).toString("base64url");
  return { token: `${expiresAt}.${signature}`, expiresAt };
}

export function verifySignedSession(token, now = Date.now()) {
  if (
    !hasAuthConfiguration() ||
    typeof token !== "string" ||
    token.length > 128
  ) {
    return false;
  }

  const parts = token.split(".");
  if (parts.length !== 2 || !/^\d{1,16}$/.test(parts[0])) return false;

  const expiresAt = Number(parts[0]);
  const suppliedSignature = Buffer.from(parts[1], "base64url");
  const normalizedSignature = Buffer.alloc(signatureBytes);
  const signatureHasValidLength = suppliedSignature.length === signatureBytes;
  if (signatureHasValidLength) suppliedSignature.copy(normalizedSignature);

  const expectedSignature = signExpiry(expiresAt);
  const signaturesMatch = timingSafeEqual(
    expectedSignature,
    normalizedSignature,
  );

  return (
    signatureHasValidLength &&
    signaturesMatch &&
    Number.isSafeInteger(expiresAt) &&
    expiresAt > now
  );
}
