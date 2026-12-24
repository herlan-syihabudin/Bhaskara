export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";

const RANGE = "MASTER_VENDOR!A1:Q1000";

function safeStr(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

function normalizeKey(v: unknown): string {
  return safeStr(v)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function categoryCode(kategori: string): string {
  const k = kategori.trim().toLowerCase();
  if (k.includes("subkon") || k.includes("mandor")) return "SBK";
  if (k.includes("mat") || k.includes("supplier") || k.includes("barang"))
    return "MAT";
  if (k.includes("jasa") || k.includes("sewa") || k.includes("alat"))
    return "JSA";
  return "VND";
}

function generateSmartVendorId(existingIds: string[], kategori: string): string {
  const prefix = categoryCode(kategori);
  const used = new Set(existingIds.map((id) => id.trim().toUpperCase()));

  let maxGlobal = 0;
  let maxPrefix = 0;

  for (const id of existingIds) {
    const clean = id.trim().toUpperCase();
    const globalMatch = clean.match(/(\d+)$/);
    if (globalMatch) {
      const n = Number(globalMatch[1]);
      if (n > maxGlobal) maxGlobal = n;
    }
    const scopedMatch = clean.match(new RegExp(`^${prefix}-(\\d+)$`));
    if (scopedMatch) {
      const n = Number(scopedMatch[1]);
      if (n > maxPrefix) maxPrefix = n;
    }
  }

  // Pakai VND-XXX kalau mayoritas data lama masih VND-XXX,
  // atau ganti ke `${prefix}-XXX` kalau mau prefix per kategori.
  let nextNum = Math.max(maxGlobal, maxPrefix) + 1;
  let candidate = `VND-${String(nextNum).padStart(3, "0")}`;
  while (used.has(candidate)) {
    nextNum += 1;
    candidate = `VND-${String(nextNum).padStart(3, "0")}`;
  }
  return candidate;
}

function getSheetsClient(writable: boolean) {
  const clientEmail = process.env.GS_CLIENT_EMAIL;
  const privateKey = process.env.GS_PRIVATE_KEY;

  if (!clientEmail || !privateKey) {
    throw new Error(
      "Environment GS_CLIENT_EMAIL / GS_PRIVATE_KEY belum diatur."
    );
  }

  const normalizedPrivateKey = privateKey
    .replace(/^["']|["']$/g, "")
    .replace(/\\n/g, "\n")
    .trim();

  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: clientEmail,
      private_key: normalizedPrivateKey,
    },
    scopes: [
      writable
        ? "https://www.googleapis.com/auth/spreadsheets"
        : "https://www.googleapis.com/auth/spreadsheets.readonly",
    ],
  });

  return google.sheets({ version: "v4", auth });
}

/* ============================================================
   GET /api/purchasing/vendors
   ============================================================ */
export async function GET() {
  try {
    const sheetId = process.env.GS_SHEET_ID;
    if (!sheetId) {
      return NextResponse.json(
        { error: "Environment GS_SHEET_ID belum diatur." },
        { status: 500 }
      );
    }

    const sheets = getSheetsClient(false);
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: RANGE,
    });

    const [, ...rows] = res.data.values ?? [];

    const items = rows
      .map((r, idx) => ({
        rowNumber: idx + 2,
        vendor_id: safeStr(r?.[0]).trim(),
        nama_vendor: safeStr(r?.[1]).trim(),
        kategori: safeStr(r?.[2]).trim(),
        pic_nama: safeStr(r?.[3]).trim(),
        no_tlp: safeStr(r?.[4]).trim(),
        email: safeStr(r?.[5]).trim(),
        alamat: safeStr(r?.[6]).trim(),
        kota: safeStr(r?.[7]).trim(),
        bank: safeStr(r?.[8]).trim(),
        no_rekening: safeStr(r?.[9]).trim(),
        atas_nama: safeStr(r?.[10]).trim(),
        npwp: safeStr(r?.[11]).trim(),
        no_sbu_kualifikasi: safeStr(r?.[12]).trim(),
        tarif_pph: safeStr(r?.[13]).trim(),
        top_hari: safeStr(r?.[14]).trim(),
        status: safeStr(r?.[15]).trim() || "ACTIVE",
        catatan: safeStr(r?.[16]).trim(),
      }))
      .filter((v) => v.vendor_id || v.nama_vendor);

    return NextResponse.json({ items });
  } catch (err) {
    console.error("VENDORS GET ERROR:", err);
    return NextResponse.json(
      { error: "Gagal mengambil data MASTER_VENDOR." },
      { status: 500 }
    );
  }
}

/* ============================================================
   POST /api/purchasing/vendors
   Body: 17 kolom + forceCreate?: boolean
   - vendor_id selalu server-generated (body.vendor_id diabaikan)
   - kalau ada duplikat dan forceCreate != true -> 409 DUPLICATE_WARNING
   ============================================================ */
export async function POST(req: NextRequest) {
  try {
    const sheetId = process.env.GS_SHEET_ID;
    if (!sheetId) {
      return NextResponse.json(
        { error: "Environment GS_SHEET_ID belum diatur." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const nama_vendor = safeStr(body?.nama_vendor).trim();
    if (!nama_vendor) {
      return NextResponse.json(
        { error: "nama_vendor wajib diisi." },
        { status: 400 }
      );
    }

    const sheets = getSheetsClient(true);

    /* ---------- Ambil existing rows A2:Q1000 ---------- */
    const existingRes = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: "MASTER_VENDOR!A2:Q1000",
    });
    const existingRows = existingRes.data.values ?? [];

    const existingIds = existingRows
      .map((r) => safeStr(r?.[0]).trim())
      .filter(Boolean);

    /* ---------- Cek duplikat ---------- */
    const targetNormName = normalizeKey(nama_vendor);
    const targetNpwp = normalizeKey(body?.npwp);
    const targetRek = normalizeKey(body?.no_rekening);

    const duplicates = existingRows
      .map((r, idx) => ({
        rowNumber: idx + 2,
        vendor_id: safeStr(r?.[0]).trim(),
        nama_vendor: safeStr(r?.[1]).trim(),
        npwp: safeStr(r?.[11]).trim(),
        no_rekening: safeStr(r?.[9]).trim(),
      }))
      .filter((row) => {
        const sameName =
          targetNormName && normalizeKey(row.nama_vendor) === targetNormName;
        const sameNpwp =
          targetNpwp && normalizeKey(row.npwp) === targetNpwp;
        const sameRek =
          targetRek && normalizeKey(row.no_rekening) === targetRek;
        return sameName || sameNpwp || sameRek;
      });

    const forceCreate = Boolean(body?.forceCreate);
    if (duplicates.length > 0 && !forceCreate) {
      return NextResponse.json(
        {
          error: "Terdeteksi potensi vendor duplikat.",
          code: "DUPLICATE_WARNING",
          duplicates,
        },
        { status: 409 }
      );
    }

    /* ---------- Generate vendor_id (server-side) ---------- */
    const vendor_id = generateSmartVendorId(
      existingIds,
      safeStr(body?.kategori)
    );

    const rowValues = [
      vendor_id,
      nama_vendor,
      safeStr(body?.kategori).trim(),
      safeStr(body?.pic_nama).trim(),
      safeStr(body?.no_tlp).trim(),
      safeStr(body?.email).trim(),
      safeStr(body?.alamat).trim(),
      safeStr(body?.kota).trim(),
      safeStr(body?.bank).trim(),
      safeStr(body?.no_rekening).trim(),
      safeStr(body?.atas_nama).trim(),
      safeStr(body?.npwp).trim(),
      safeStr(body?.no_sbu_kualifikasi).trim(),
      safeStr(body?.tarif_pph).trim(),
      safeStr(body?.top_hari).trim(),
      safeStr(body?.status).trim() || "ACTIVE",
      safeStr(body?.catatan).trim(),
    ];

    await sheets.spreadsheets.values.append({
      spreadsheetId: sheetId,
      range: "MASTER_VENDOR!A:Q",
      valueInputOption: "USER_ENTERED",
      requestBody: { values: [rowValues] },
    });

    return NextResponse.json(
      {
        ok: true,
        vendor_id,
        duplicates, // [] kalau tidak ada; terisi kalau forceCreate = true
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("VENDORS POST ERROR:", err);
    return NextResponse.json(
      { error: "Gagal menambahkan vendor baru." },
      { status: 500 }
    );
  }
}

/* ============================================================
   PATCH /api/purchasing/vendors
   Body: rowNumber + 17 kolom
   ============================================================ */
export async function PATCH(req: NextRequest) {
  try {
    const sheetId = process.env.GS_SHEET_ID;
    if (!sheetId) {
      return NextResponse.json(
        { error: "Environment GS_SHEET_ID belum diatur." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const rowNumber = Number(body?.rowNumber);
    if (!Number.isInteger(rowNumber) || rowNumber < 2) {
      return NextResponse.json(
        { error: "rowNumber tidak valid." },
        { status: 400 }
      );
    }

    const rowValues = [
      safeStr(body?.vendor_id).trim(),
      safeStr(body?.nama_vendor).trim(),
      safeStr(body?.kategori).trim(),
      safeStr(body?.pic_nama).trim(),
      safeStr(body?.no_tlp).trim(),
      safeStr(body?.email).trim(),
      safeStr(body?.alamat).trim(),
      safeStr(body?.kota).trim(),
      safeStr(body?.bank).trim(),
      safeStr(body?.no_rekening).trim(),
      safeStr(body?.atas_nama).trim(),
      safeStr(body?.npwp).trim(),
      safeStr(body?.no_sbu_kualifikasi).trim(),
      safeStr(body?.tarif_pph).trim(),
      safeStr(body?.top_hari).trim(),
      safeStr(body?.status).trim() || "ACTIVE",
      safeStr(body?.catatan).trim(),
    ];

    const sheets = getSheetsClient(true);
    await sheets.spreadsheets.values.update({
      spreadsheetId: sheetId,
      range: `MASTER_VENDOR!A${rowNumber}:Q${rowNumber}`,
      valueInputOption: "USER_ENTERED",
      requestBody: { values: [rowValues] },
    });

    return NextResponse.json({ ok: true, rowNumber });
  } catch (err) {
    console.error("VENDORS PATCH ERROR:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui data vendor." },
      { status: 500 }
    );
  }
}
