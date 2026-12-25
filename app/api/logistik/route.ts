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

/* ============================================================
   GET /api/logistik?project_id=...
   ============================================================ */
export async function GET(req: NextRequest) {
  try {
    const sheetId = process.env.GS_SHEET_ID;
    if (!sheetId) {
      return NextResponse.json(
        { error: "Environment GS_SHEET_ID belum diatur." },
        { status: 500 }
      );
    }

    const projectIdFilter = safeStr(req.nextUrl.searchParams.get("project_id"))
      .trim()
      .toLowerCase();

    const sheets = getSheetsClient(false);
    const logRows = await safeGetValues(sheets, sheetId, "LOGISTIK!A1:Z500");
    if (logRows.length === 0) {
      return NextResponse.json({ items: [], totalRawRows: 0, projects: {} });
    }

    const [mrRows, vendorRows, projectRows] = await Promise.all([
      safeGetValues(sheets, sheetId, "MATERIAL_REQUESTS!A1:L500"),
      safeGetValues(sheets, sheetId, "MASTER_VENDOR!A1:Q500"),
      safeGetValues(sheets, sheetId, "PROJECTS!A1:C300"),
    ]);

    const mrMap = new Map<
      string,
      { nama_item: string; qty: string; satuan: string; project_id: string }
    >();
    for (const r of mrRows.slice(1)) {
      const mrId = safeStr(r?.[0]).trim();
      if (!mrId) continue;
      mrMap.set(mrId, {
        nama_item: safeStr(r?.[3]).trim(),
        qty: safeStr(r?.[4]).trim(),
        satuan: safeStr(r?.[5]).trim(),
        project_id: safeStr(r?.[2]).trim(),
      });
    }

    const vendorMap = new Map<string, string>();
    for (const r of vendorRows.slice(1)) {
      const vId = safeStr(r?.[0]).trim();
      if (!vId) continue;
      vendorMap.set(vId, safeStr(r?.[1]).trim());
    }

    const projectMap = new Map<string, string>();
    for (const r of projectRows.slice(1)) {
      const pid = safeStr(r?.[0]).trim();
      const pname = safeStr(r?.[1]).trim();
      if (pid && pname) {
        projectMap.set(pid.toLowerCase(), pname);
      }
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
    const idxCatatan = findCol(headers, ["catatan", "notes", "note"], 11);

    const allItems = logRows
      .slice(1)
      .map((r, idx) => {
        const rowNumber = idx + 2;
        const log_id = safeStr(r?.[idxLogId]).trim();
        const mr_id = safeStr(r?.[idxMrId]).trim();
        const vendor_id = safeStr(r?.[idxVendor]).trim();
        const mrInfo = mrMap.get(mr_id);
        const project_id =
          safeStr(r?.[idxProject]).trim() || mrInfo?.project_id || "";

        return {
          rowNumber,
          log_id,
          mr_id,
          project_id,
          project_name: projectMap.get(project_id.toLowerCase()) ?? "",
          no_po: safeStr(r?.[idxNoPo]).trim(),
          no_sj: safeStr(r?.[idxNoSj]).trim(),
          vendor_id,
          tgl_kirim: safeStr(r?.[idxTglKirim]).trim(),
          tgl_terima: safeStr(r?.[idxTglTerima]).trim(),
          qty_terima: safeStr(r?.[idxQtyTerima]).trim(),
          status_terima: safeStr(r?.[idxStatus]).trim(),
          file_url: safeStr(r?.[idxFileUrl]).trim(),
          catatan: safeStr(r?.[idxCatatan]).trim(),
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
      projects: Object.fromEntries(projectMap),
    });
  } catch (err) {
    console.error("LOGISTIK GET ERROR:", err);
    return NextResponse.json(
      { error: "Gagal mengambil data LOGISTIK." },
      { status: 500 }
    );
  }
}

/* ============================================================
   POST /api/logistik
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

    /* ---------- Validasi dasar ---------- */
    const rowNumber = Number(body?.rowNumber);
    if (!Number.isInteger(rowNumber) || rowNumber < 2) {
      return NextResponse.json(
        { error: "rowNumber tidak valid." },
        { status: 400 }
      );
    }

    const qtyNum = Number(body?.qty_terima);
    if (
      body?.qty_terima === "" ||
      body?.qty_terima == null ||
      Number.isNaN(qtyNum)
    ) {
      return NextResponse.json(
        { error: "qty_terima wajib diisi dan harus berupa angka." },
        { status: 400 }
      );
    }
    if (qtyNum < 0) {
      return NextResponse.json(
        { error: "qty_terima tidak boleh negatif." },
        { status: 400 }
      );
    }

    /* ---------- Normalisasi input ---------- */
    const no_sj = safeStr(body?.no_sj).trim();
    const tgl_terima =
      safeStr(body?.tgl_terima).trim() || new Date().toISOString().slice(0, 10);

    const rawMode = safeStr(body?.mode).trim().toUpperCase();
    const mode: "PARTIAL" | "RECEIVED" =
      rawMode === "PARTIAL" ? "PARTIAL" : "RECEIVED";

    const catatan = safeStr(body?.catatan).trim();
    const incomingFileUrl = safeStr(body?.file_url).trim();

    /* ---------- Validasi aturan bisnis ---------- */
    if (mode === "RECEIVED" && !no_sj) {
      return NextResponse.json(
        { error: "no_sj wajib diisi untuk konfirmasi Full Received." },
        { status: 400 }
      );
    }

    if (incomingFileUrl && !/^https?:\/\//i.test(incomingFileUrl)) {
      return NextResponse.json(
        { error: "file_url harus diawali http:// atau https://." },
        { status: 400 }
      );
    }

    const status_terima =
      safeStr(body?.status_terima).trim() ||
      (mode === "PARTIAL"
        ? `Partial GR (SJ: ${no_sj || "-"})`
        : `Diterima (GR) - SJ: ${no_sj || "-"}`);

    /* ---------- Ambil baris existing untuk guard & preserve ---------- */
    const sheets = getSheetsClient(true);

    const existingRowRes = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: `LOGISTIK!A${rowNumber}:L${rowNumber}`,
    });
    const existingRow = existingRowRes.data.values?.[0] ?? [];

    const expectedLogId = safeStr(body?.log_id).trim();
    const expectedMrId = safeStr(body?.mr_id).trim();
    const expectedProjectId = safeStr(body?.project_id).trim();

    const actualLogId = safeStr(existingRow[0]).trim();
    const actualMrId = safeStr(existingRow[1]).trim();
    const actualProjectId = safeStr(existingRow[2]).trim();

    if (expectedLogId && actualLogId && expectedLogId !== actualLogId) {
      return NextResponse.json(
        {
          error:
            "Konflik baris LOGISTIK (log_id tidak cocok). Silakan refresh.",
        },
        { status: 409 }
      );
    }
    if (expectedMrId && actualMrId && expectedMrId !== actualMrId) {
      return NextResponse.json(
        {
          error:
            "Konflik baris LOGISTIK (mr_id tidak cocok). Silakan refresh.",
        },
        { status: 409 }
      );
    }
    if (
      expectedProjectId &&
      actualProjectId &&
      expectedProjectId !== actualProjectId
    ) {
      return NextResponse.json(
        {
          error:
            "Konflik baris LOGISTIK (project_id tidak cocok). Silakan refresh.",
        },
        { status: 409 }
      );
    }

    const existingFileUrl = safeStr(existingRow[10]).trim();
    const finalFileUrl = incomingFileUrl || existingFileUrl;

    const existingCatatan = safeStr(existingRow[11]).trim();
    const finalCatatan = catatan || existingCatatan;

    /* ---------- Update ---------- */
    await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId: sheetId,
      requestBody: {
        valueInputOption: "USER_ENTERED",
        data: [
          { range: `LOGISTIK!E${rowNumber}`, values: [[no_sj]] },
          {
            range: `LOGISTIK!H${rowNumber}:L${rowNumber}`,
            values: [
              [tgl_terima, qtyNum, status_terima, finalFileUrl, finalCatatan],
            ],
          },
        ],
      },
    });

    return NextResponse.json({
      ok: true,
      rowNumber,
      mode,
      no_sj,
      tgl_terima,
      status_terima,
      qty_terima: qtyNum,
      file_url: finalFileUrl,
      catatan: finalCatatan,
    });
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
