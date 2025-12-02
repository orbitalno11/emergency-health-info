import crypto from "node:crypto";

const SESSION_COOKIE_NAME = "health_session";
const DEFAULT_SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

type SessionPayload = {
  allowedUsernames: string[];
  exp: number; // unix timestamp (seconds)
};

function getSessionSecret(): string {
  const secret = process.env.HEALTH_SESSION_SECRET;
  if (!secret || secret.length === 0) {
    // สำหรับ development: ควรตั้งค่า HEALTH_SESSION_SECRET ใน .env เมื่อใช้งานจริง
    return "dev-health-session-secret";
  }
  return secret;
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecode(input: string): Buffer {
  const padLength = (4 - (input.length % 4)) % 4;
  const padded = input.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat(padLength);
  return Buffer.from(padded, "base64");
}

function signPayload(payload: string): string {
  const secret = getSessionSecret();
  return crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");
}

export function encodeSession(
  payload: SessionPayload,
  ttlSeconds: number = DEFAULT_SESSION_TTL_SECONDS,
): { token: string; maxAge: number } {
  const now = Math.floor(Date.now() / 1000);
  const fullPayload: SessionPayload = {
    allowedUsernames: payload.allowedUsernames,
    exp: now + ttlSeconds,
  };

  const json = JSON.stringify(fullPayload);
  const body = base64UrlEncode(json);
  const signature = signPayload(body);
  const token = `${body}.${signature}`;

  return { token, maxAge: ttlSeconds };
}

export function decodeSession(token: string | undefined | null): SessionPayload | null {
  if (!token) return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;

  const expected = signPayload(body);
  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
    return null;
  }

  try {
    const json = base64UrlDecode(body).toString("utf8");
    const payload = JSON.parse(json) as SessionPayload;
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp < now) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function issueSessionForMember(
  memberUsername: string,
  existingToken?: string,
): { token: string; maxAge: number } {
  const existing = decodeSession(existingToken);
  const allowed = new Set(existing?.allowedUsernames ?? []);
  allowed.add(memberUsername);

  return encodeSession({
    allowedUsernames: Array.from(allowed),
    exp: 0, // will be overwritten in encodeSession
  });
}

export function isAuthorizedForMember(
  token: string | undefined | null,
  memberUsername: string,
): boolean {
  const payload = decodeSession(token);
  if (!payload) return false;
  return payload.allowedUsernames.includes(memberUsername);
}

export { SESSION_COOKIE_NAME, DEFAULT_SESSION_TTL_SECONDS };


