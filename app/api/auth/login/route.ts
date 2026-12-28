import { NextResponse } from "next/server";
import { z } from "zod";
import { getSheets, SHEET_ID } from "@/lib/googleSheets";
import { verifyPassword } from "@/lib/auth/password";
import { normalizeBbmRole } from "@/lib/auth/rbac";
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

export async function POST(req: Request) {
  try {
    const parsed = LoginSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Email atau password tidak valid." }, { status: 400 });
    }

    const { email, password } = parsed.data;

    // 1. Bootstrap Admin (opsional, dari env — hanya jika email cocok)
    const bootEmail = process.env.AUTH_BOOTSTRAP_EMAIL?.trim().toLowerCase();
    const bootHash = process.env.AUTH_BOOTSTRAP_PASSWORD_HASH?.trim();
    if (bootEmail && bootHash && email === bootEmail && verifyPassword(password, bootHash)) {
      const token = await signSessionToken({
        sub: "BOOTSTRAP-ADMIN",
        nama: "Administrator BBM",
        email: bootEmail,
        role: "DIREKTUR",
      });
      const res = NextResponse.json({
        user: { id: "BOOTSTRAP-ADMIN", nama: "Administrator BBM", email: bootEmail, role: "DIREKTUR" },
      });
      res.cookies.set(SESSION_COOKIE_NAME, token, buildSessionCookieOptions());
      return res;
    }

    // 2. Verifikasi terhadap MASTER_KARYAWAN!A:L
    const sheets = getSheets();
    const sheetRes = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: "MASTER_KARYAWAN!A:L",
    });

    const rows = (sheetRes.data.values ?? []).slice(1);
    const matched = rows.find((r) => String(r[8] ?? "").trim().toLowerCase() === email);

    if (!matched) {
      return NextResponse.json({ error: "Email atau password salah." }, { status: 401 });
    }

    const karyawanId = String(matched[0] ?? "").trim();
    const nama = String(matched[1] ?? "").trim();
    const statusKerja = String(matched[5] ?? "").trim().toUpperCase();
    const passwordHash = String(matched[9] ?? "").trim();
    const systemRole = normalizeBbmRole(matched[10]);
    const authActive = String(matched[11] ?? "").trim().toUpperCase() === "TRUE";

    if (!authActive || statusKerja !== "AKTIF" || !systemRole) {
      return NextResponse.json({ error: "Akun tidak aktif atau role belum ditetapkan." }, { status: 403 });
    }

    if (!verifyPassword(password, passwordHash)) {
      return NextResponse.json({ error: "Email atau password salah." }, { status: 401 });
    }

    const token = await signSessionToken({ sub: karyawanId, nama, email, role: systemRole });
    const res = NextResponse.json({
      user: { id: karyawanId, nama, email, role: systemRole },
    });
    res.cookies.set(SESSION_COOKIE_NAME, token, buildSessionCookieOptions());
    return res;
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    return NextResponse.json({ error: "Gagal memproses login." }, { status: 500 });
  }
}
