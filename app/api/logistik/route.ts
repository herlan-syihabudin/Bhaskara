export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";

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

function findCol(headers: string[], names: string[], fallback: number) {
  const norm = headers.map((h) => safeStr(h).trim().toLowerCase());
  for (const name of names) {
    const idx = norm.indexOf(name.toLowerCase());
    if (idx !== -1) return idx;
  }
  return fallback;
}

async function safeGetValues(
  sheets: ReturnType<typeof google.sheets>,
  spreadsheetId: string,
  range: string
) {
  try {
    const res = await sheets.spreadsheets.values.get({ spreadsheetId, range });
    return res.data.values ?? [];
  } catch {
    return [];
  }
}

export async function GET(req: NextRequest) {
  try {
    const sheetId = process.env.GS_SHEET_ID;
    if (!sheetId) {
      return NextResponse.json(
        { error: "Environment GS_SHEET_ID belum diatur." },
        { status: 500 }
      );
    }

    const projectIdFilter = safeStr(
      req.nextUrl.searchParams.get("project_id")
    )
      .trim()
      .toLowerCase();

    const sheets = getSheetsClient(false);
    const logRows = await safeGetValues(sheets, sheetId, "LOGISTIK!A1:Z500");
    if (logRows.length === 0) {
      return NextResponse.json({ items: [], totalRawRows: 0 });
    }

    const [mrRows, vendorRows] = await Promise.all([
      safeGetValues(sheets, sheetId, "MATERIAL_REQUESTS!A1:L500"),
      safeGetValues(sheets, sheetId, "MASTER_VENDOR!A1:Q500"),
    ]);

    const mrMap = new Map<
      string,
      { nama_item: string; qty: string; satuan: string }
    >();
    for (const r of mrRows.slice(1)) {
      const mrId = safeStr(r?.[0]).trim();
      if (!mrId) continue;
      mrMap.set(mrId, {
        nama_item: safeStr(r?.[3]).trim(),
        qty: safeStr(r?.[4]).trim(),
        satuan: safeStr(r?.[5]).trim(),
      });
    }

    const vendorMap = new Map<string, string>();
    for (const r of vendorRows.slice(1)) {
      const vId = safeStr(r?.[0]).trim();
      if (!vId) continue;
      vendorMap.set(vId, safeStr(r?.[1]).trim());
    }

    const headers = (logRows[0] ?? []).map((h) => safeStr(h).trim());
    const idxLogId = findCol(headers, ["log_id", "id"], 0);
    const idxMrId = findCol(headers, ["mr_id", "req_id"], 1);
    const idxProject = findCol(headers, ["project_id", "kode_proyek"], 2);
    const idxNoPo = findCol(headers, ["no_po", "po_no"], 3);
    const idxNoSj = findCol(headers, ["no_sj", "sj_no"], 4);
    const idxVendor = findCol(headers, ["vendor_id"], 5);
    const idxTglKirim = findCol(headers, ["tgl_kirim"], 6);
    const idxTglTerima = findCol(headers, ["tgl_terima"], 7);
    const idxQtyTerima = findCol(headers, ["qty_terima"], 8);
    const idxStatus = findCol(headers, ["status_terima", "status"], 9);
    const idxFileUrl = findCol(headers, ["file_url", "url"], 10);

    const allItems = logRows
      .slice(1)
      .map((r, idx) => {
        const rowNumber = idx + 2;
        const log_id = safeStr(r?.[idxLogId]).trim();
        const mr_id = safeStr(r?.[idxMrId]).trim();
        const project_id = safeStr(r?.[idxProject]).trim();
        const vendor_id = safeStr(r?.[idxVendor]).trim();
        const mrInfo = mrMap.get(mr_id);

        return {
          rowNumber,
          log_id,
          mr_id,
          project_id,
          no_po: safeStr(r?.[idxNoPo]).trim(),
          no_sj: safeStr(r?.[idxNoSj]).trim(),
          vendor_id,
          tgl_kirim: safeStr(r?.[idxTglKirim]).trim(),
          tgl_terima: safeStr(r?.[idxTglTerima]).trim(),
          qty_terima: safeStr(r?.[idxQtyTerima]).trim(),
          status_terima: safeStr(r?.[idxStatus]).trim(),
          file_url: safeStr(r?.[idxFileUrl]).trim(),
          nama_item: mrInfo?.nama_item ?? "",
          qty_mr: mrInfo?.qty ?? "",
          satuan: mrInfo?.satuan ?? "",
          nama_vendor: vendorMap.get(vendor_id) ?? "",
        };
      })
      .filter((item) => item.log_id || item.mr_id || item.project_id);

    const items = projectIdFilter
      ? allItems.filter(
          (item) => item.project_id.toLowerCase() === projectIdFilter
        )
      : allItems;

    return NextResponse.json({
      items,
      totalRawRows: allItems.length,
    });
  } catch (err) {
    console.error("LOGISTIK GET ERROR:", err);
    return NextResponse.json(
      { error: "Gagal mengambil data LOGISTIK." },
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
    const rowNumber = Number(body?.rowNumber);
    if (!Number.isInteger(rowNumber) || rowNumber < 2) {
      return NextResponse.json(
        { error: "rowNumber tidak valid." },
        { status: 400 }
      );
    }

    const no_sj = safeStr(body?.no_sj).trim();
    const tgl_terima =
      safeStr(body?.tgl_terima).trim() ||
      new Date().toISOString().slice(0, 10);
    const qty_terima =
      body?.qty_terima === "" || body?.qty_terima == null
        ? ""
        : Number(body.qty_terima);
    const status_terima =
      safeStr(body?.status_terima).trim() || "Diterima (GR)";

    const sheets = getSheetsClient(true);
    await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId: sheetId,
      requestBody: {
        valueInputOption: "USER_ENTERED",
        data: [
          { range: `LOGISTIK!E${rowNumber}`, values: [[no_sj]] },
          {
            range: `LOGISTIK!H${rowNumber}:J${rowNumber}`,
            values: [[tgl_terima, qty_terima, status_terima]],
          },
        ],
      },
    });

    return NextResponse.json({ ok: true, rowNumber, status_terima });
  } catch (err) {
    console.error("LOGISTIK POST ERROR:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal mengupdate status LOGISTIK.",
      },
      { status: 500 }
    );
  }
}
