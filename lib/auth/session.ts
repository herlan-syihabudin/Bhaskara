
import { NextRequest, NextResponse } from "next/server";
import {
  hasPermission,
  normalizeBbmRole,
  type BbmRole,
  type Permission,
} from "./rbac";

export const SESSION_COOKIE_NAME = "bbm_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 jam
export const MAX_SESSION_TTL_SECONDS = 60 * 60 * 24; // Hard cap 24 jam

export interface SessionPayload {
  sub: string;
  nama: string;
  email: string;
  role: BbmRole;
  iat: number;
  exp: number;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getSecret(): string {
  const s = process.env.AUTH_JWT_SECRET;

  if (!s || s.length < 32) {
    throw new Error(
      "AUTH_JWT_SECRET wajib diset minimal 32 karakter."
    );
  }

  return s;
}

function base64UrlEncode(input: Uint8Array | string): string {
  const bytes =
    typeof input === "string"
      ? new TextEncoder().encode(input)
      : input;

  let binary = "";

  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }

  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function base64UrlDecodeToBytes(input: string): Uint8Array {
  if (!/^[A-Za-z0-9\-_]+$/.test(input)) {
    throw new Error("Invalid base64url characters");
  }

  const padded = input
    .replace(/-/g, "+")
    .replace(/_/g, "/")
    .padEnd(Math.ceil(input.length / 4) * 4, "=");

  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);

  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  return bytes;
}

// Konversi aman ke ArrayBuffer untuk Web Crypto API
function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);
  return buffer;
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
  const safeTtl = Math.min(
    Math.max(60, Math.floor(ttlSeconds)),
    MAX_SESSION_TTL_SECONDS
  );

  const sub = user.sub.trim();
  const nama = user.nama.trim();
  const email = user.email.trim().toLowerCase();
  const role = normalizeBbmRole(user.role);

  if (!sub || !nama || !EMAIL_RE.test(email) || !role) {
    throw new Error("Data pengguna tidak valid untuk membuat session.");
  }

  const now = Math.floor(Date.now() / 1000);

  const header = base64UrlEncode(
    JSON.stringify({
      alg: "HS256",
      typ: "JWT",
    })
  );

  const payload = base64UrlEncode(
    JSON.stringify({
      sub,
      nama,
      email,
      role,
      iat: now,
      exp: now + safeTtl,
    })
  );

  const data = `${header}.${payload}`;

  const key = await importHmacKey(getSecret());

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(data)
  );

  return `${data}.${base64UrlEncode(
    new Uint8Array(signature)
  )}`;
}

export async function verifySessionToken(
  token?: string | null
): Promise<SessionPayload | null> {
  if (!token || typeof token !== "string") return null;

  // Mencegah token dengan ukuran berlebihan
  if (token.length > 8192) return null;

  const parts = token.split(".");

  if (parts.length !== 3) return null;

  try {
    const [headerB64, payloadB64, sigB64] = parts;

    if (!headerB64 || !payloadB64 || !sigB64) {
      return null;
    }

    // 1. Validasi header
    const header = JSON.parse(
      new TextDecoder().decode(
        base64UrlDecodeToBytes(headerB64)
      )
    ) as {
      alg?: unknown;
      typ?: unknown;
    };

    if (header?.alg !== "HS256" || header?.typ !== "JWT") {
      return null;
    }

    // 2. Validasi signature HMAC-SHA256
    const key = await importHmacKey(getSecret());

    const signatureBytes = base64UrlDecodeToBytes(sigB64);

    // FIX: Uint8Array<ArrayBufferLike> -> ArrayBuffer
    const signatureBuffer = toArrayBuffer(signatureBytes);

    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      signatureBuffer,
      new TextEncoder().encode(
        `${headerB64}.${payloadB64}`
      )
    );

    if (!valid) return null;

    // 3. Validasi claims
    const decoded = JSON.parse(
      new TextDecoder().decode(
        base64UrlDecodeToBytes(payloadB64)
      )
    ) as Partial<SessionPayload>;

    const now = Math.floor(Date.now() / 1000);

    if (typeof decoded.sub !== "string" || !decoded.sub.trim()) {
      return null;
    }

    if (typeof decoded.nama !== "string" || !decoded.nama.trim()) {
      return null;
    }

    if (
      typeof decoded.email !== "string" ||
      !EMAIL_RE.test(decoded.email.trim())
    ) {
      return null;
    }

    const role = normalizeBbmRole(decoded.role);

    if (!role) return null;

    if (
      typeof decoded.iat !== "number" ||
      !Number.isSafeInteger(decoded.iat)
    ) {
      return null;
    }

    if (
      typeof decoded.exp !== "number" ||
      !Number.isSafeInteger(decoded.exp)
    ) {
      return null;
    }

    if (decoded.iat > now + 60) return null;
    if (decoded.exp <= now) return null;
    if (decoded.exp <= decoded.iat) return null;

    if (
      decoded.exp - decoded.iat >
      MAX_SESSION_TTL_SECONDS
    ) {
      return null;
    }

    return {
      sub: decoded.sub.trim(),
      nama: decoded.nama.trim(),
      email: decoded.email.trim().toLowerCase(),
      role,
      iat: decoded.iat,
      exp: decoded.exp,
    };
  } catch {
    return null;
  }
}

export async function getSessionFromRequest(
  req: NextRequest | Request
): Promise<SessionPayload | null> {
  try {
    let rawCookie: string | undefined;

    if (
      "cookies" in req &&
      typeof req.cookies?.get === "function"
    ) {
      rawCookie = req.cookies
        .get(SESSION_COOKIE_NAME)?.value;
    } else {
      const header = req.headers.get("cookie") ?? "";

      const match = header
        .split(";")
        .map((c) => c.trim())
        .find((c) =>
          c.startsWith(`${SESSION_COOKIE_NAME}=`)
        );

      rawCookie = match
        ? match.slice(SESSION_COOKIE_NAME.length + 1)
        : undefined;
    }

    if (!rawCookie || rawCookie.length > 8192) {
      return null;
    }

    let decoded = rawCookie;

    try {
      decoded = decodeURIComponent(rawCookie);
    } catch {
      return null;
    }

    return await verifySessionToken(decoded);
  } catch {
    return null;
  }
}

export async function requirePermission(
  req: NextRequest | Request,
  permission: Permission
): Promise<
  | { session: SessionPayload; error?: never }
  | { session?: never; error: NextResponse }
> {
  const session = await getSessionFromRequest(req);

  if (!session) {
    return {
      error: NextResponse.json(
        {
          error: "Unauthorized: silakan login terlebih dahulu.",
        },
        { status: 401 }
      ),
    };
  }

  if (!hasPermission(session.role, permission)) {
    return {
      error: NextResponse.json(
        {
          error: `Forbidden: role ${session.role} tidak memiliki izin ${permission}.`,
        },
        { status: 403 }
      ),
    };
  }

  return { session };
}

export function buildSessionCookieOptions(
  maxAge = SESSION_TTL_SECONDS
) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}
