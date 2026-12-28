import { NextRequest, NextResponse } from "next/server";
import { hasPermission, normalizeBbmRole, type BbmRole, type Permission } from "./rbac";

export const SESSION_COOKIE_NAME = "bbm_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 jam

export interface SessionPayload {
  sub: string; // karyawan_id
  nama: string;
  email: string;
  role: BbmRole;
  iat: number;
  exp: number;
}

function getSecret(): string {
  const s = process.env.AUTH_JWT_SECRET;
  if (!s || s.length < 32) {
    throw new Error("AUTH_JWT_SECRET wajib diset minimal 32 karakter.");
  }
  return s;
}

function base64UrlEncode(input: Uint8Array | string): string {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : input;
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlDecodeToBytes(input: string): Uint8Array {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(input.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function importHmacKey(secret: string) {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function signSessionToken(
  user: Omit<SessionPayload, "iat" | "exp">,
  ttlSeconds = SESSION_TTL_SECONDS
): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64UrlEncode(JSON.stringify({ ...user, iat: now, exp: now + ttlSeconds }));
  const data = `${header}.${payload}`;
  const key = await importHmacKey(getSecret());
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  return `${data}.${base64UrlEncode(new Uint8Array(sig))}`;
}

export async function verifySessionToken(token?: string | null): Promise<SessionPayload | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    const [header, payload, signature] = parts;
    const key = await importHmacKey(getSecret());
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      base64UrlDecodeToBytes(signature),
      new TextEncoder().encode(`${header}.${payload}`)
    );
    if (!valid) return null;

    const decoded = JSON.parse(new TextDecoder().decode(base64UrlDecodeToBytes(payload))) as SessionPayload;
    const now = Math.floor(Date.now() / 1000);
    if (!decoded.exp || decoded.exp < now) return null;
    const role = normalizeBbmRole(decoded.role);
    if (!decoded.sub || !role) return null;
    return { ...decoded, role };
  } catch {
    return null;
  }
}

export async function getSessionFromRequest(req: NextRequest | Request): Promise<SessionPayload | null> {
  const cookieToken =
    "cookies" in req
      ? req.cookies.get(SESSION_COOKIE_NAME)?.value
      : req.headers
          .get("cookie")
          ?.split(";")
          .map((c) => c.trim())
          .find((c) => c.startsWith(`${SESSION_COOKIE_NAME}=`))
          ?.split("=")[1];

  return verifySessionToken(cookieToken ? decodeURIComponent(cookieToken) : null);
}

export async function requirePermission(
  req: NextRequest | Request,
  permission: Permission
): Promise<{ session: SessionPayload; error?: never } | { session?: never; error: NextResponse }> {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return {
      error: NextResponse.json({ error: "Unauthorized: silakan login terlebih dahulu." }, { status: 401 }),
    };
  }
  if (!hasPermission(session.role, permission)) {
    return {
      error: NextResponse.json(
        { error: `Forbidden: role ${session.role} tidak memiliki izin ${permission}.` },
        { status: 403 }
      ),
    };
  }
  return { session };
}

export function buildSessionCookieOptions(maxAge = SESSION_TTL_SECONDS) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}
