import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSheets, SHEET_ID } from "@/lib/googleSheets";
import { verifyPassword } from "@/lib/auth/password";
import { normalizeBbmRole } from "@/lib/auth/rbac";
import {
  buildLoginKey,
  checkLoginRateLimit,
  clearLoginFailures,
  recordLoginFailure,
} from "@/lib/auth/rateLimit";
import {
  buildSessionCookieOptions,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth/session";

export const runtime = "nodejs";

const LoginSchema = z.object({
  email: z.string().email().transform((v) => v.trim().toLowerCase()),
  password: z.string().min(6),
});

function isHttpsRequest(req: NextRequest): boolean {
  const xfProto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
  if (xfProto === "https") return true;
  if (xfProto === "http") return false;
  return req.nextUrl.protocol === "https:";
}

export async function POST(req: NextRequest) {
  try {
    const parsed = LoginSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: "Email atau password tidak valid." }, { status: 400 });
    }

    const { email, password } = parsed.data;
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "unknown";
    const rateKey = buildLoginKey(ip, email);

    const limit = checkLoginRateLimit(rateKey);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: `Terlalu banyak percobaan gagal. Coba lagi dalam ${limit.retryAfterSec} detik.` },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
      );
    }

    const https = isHttpsRequest(req);

    // 1. Bootstrap Admin
    const bootEnabled = String(process.env.AUTH_BOOTSTRAP_ENABLED ?? "false").toLowerCase() === "true";
    const bootEmail = process.env.AUTH_BOOTSTRAP_EMAIL?.trim().toLowerCase();
    const bootHash = process.env.AUTH_BOOTSTRAP_PASSWORD_HASH?.trim().replace(/^["']|["']$/g, "");
    if (bootEnabled && bootEmail && bootHash && email === bootEmail) {
      if (verifyPassword(password, bootHash)) {
        clearLoginFailures(rateKey);
        const token = await signSessionToken({
          sub: "BOOTSTRAP-ADMIN",
          nama: "Administrator BBM",
          email: bootEmail,
          role: "DIREKTUR",
        });
        const res = NextResponse.json({
          user: { id: "BOOTSTRAP-ADMIN", nama: "Administrator BBM", email: bootEmail, role: "DIREKTUR" },
        });
        res.cookies.set(SESSION_COOKIE_NAME, token, buildSessionCookieOptions(undefined, https));
        return res;
      }
      recordLoginFailure(rateKey);
      return NextResponse.json({ error: "Email atau password salah." }, { status: 401 });
    }

    // 2. Verifikasi terhadap MASTER_KARYAWAN!A:L
    if (!SHEET_ID) {
      return NextResponse.json({ error: "GS_SHEET_ID belum diatur." }, { status: 500 });
    }

    const sheets = getSheets();
    const sheetRes = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: "'MASTER_KARYAWAN'!A:L",
    });

    const rows = (sheetRes.data.values ?? []).slice(1);
    const matched = rows.find((r) => String(r[8] ?? "").trim().toLowerCase() === email);

    if (!matched) {
      recordLoginFailure(rateKey);
      return NextResponse.json({ error: "Email atau password salah." }, { status: 401 });
    }

    const karyawanId = String(matched[0] ?? "").trim();
    const nama = String(matched[1] ?? "").trim();
    const statusKerja = String(matched[5] ?? "").trim().toUpperCase();
    const passwordHash = String(matched[9] ?? "").trim();
    const systemRole = normalizeBbmRole(matched[10]);
    const authActive = String(matched[11] ?? "").trim().toUpperCase() === "TRUE";

    if (!authActive || statusKerja !== "AKTIF" || !systemRole) {
      recordLoginFailure(rateKey);
      return NextResponse.json({ error: "Akun tidak aktif atau role belum ditetapkan." }, { status: 403 });
    }

    if (!verifyPassword(password, passwordHash)) {
      recordLoginFailure(rateKey);
      return NextResponse.json({ error: "Email atau password salah." }, { status: 401 });
    }

    clearLoginFailures(rateKey);
    const token = await signSessionToken({ sub: karyawanId, nama, email, role: systemRole });
    const res = NextResponse.json({
      user: { id: karyawanId, nama, email, role: systemRole },
    });
    res.cookies.set(SESSION_COOKIE_NAME, token, buildSessionCookieOptions(undefined, https));
    return res;
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    return NextResponse.json({ error: "Gagal memproses login." }, { status: 500 });
  }
}
