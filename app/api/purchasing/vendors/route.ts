export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";

const RANGE = "MASTER_VENDOR!A1:Q1000";

function safeStr(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

function getSheetsClient(writable: boolean) {
  const clientEmail = process.env.GS_CLIENT_EMAIL;
  const privateKey = process.env.GS_PRIVATE_KEY;

  if (!clientEmail || !privateKey) {
    throw new Error("Environment GS_CLIENT_EMAIL / GS_PRIVATE_KEY belum diatur.");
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

function generateNextVendorId(existingIds: string[]): string {
  let maxNum = 0;
  for (const id of existingIds) {
    const match = id.match(/^VND-(\d+)$/i);
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return `VND-${String(maxNum + 1).padStart(3, "0")}`;
}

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
    const existingRes = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: "MASTER_VENDOR!A2:A1000",
    });
    const existingIds = (existingRes.data.values ?? []).map((r) =>
      safeStr(r?.[0]).trim()
    );

    const vendor_id =
      safeStr(body?.vendor_id).trim() || generateNextVendorId(existingIds);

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

    return NextResponse.json({ ok: true, vendor_id }, { status: 201 });
  } catch (err) {
    console.error("VENDORS POST ERROR:", err);
    return NextResponse.json(
      { error: "Gagal menambahkan vendor baru." },
      { status: 500 }
    );
  }
}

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
