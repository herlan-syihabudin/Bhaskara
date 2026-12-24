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

function generateNextLogId(existingIds: string[]): string {
  let maxNum = 0;
  for (const id of existingIds) {
    const match = id.match(/^LOG-(\d+)$/i);
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return `LOG-${String(maxNum + 1).padStart(3, "0")}`;
}

function buildDefaultPoNumber(projectId: string, seq: number): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const cleanProj = safeStr(projectId).replace(/^PRJ-/i, "") || "GEN";
  return `PO/${cleanProj}/BBM/${yyyy}${mm}-${String(seq).padStart(3, "0")}`;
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
    const [mrRows, vendorRows, logRows] = await Promise.all([
      safeGetValues(sheets, sheetId, "MATERIAL_REQUESTS!A1:L500"),
      safeGetValues(sheets, sheetId, "MASTER_VENDOR!A1:Q500"),
      safeGetValues(sheets, sheetId, "LOGISTIK!A1:K500"),
    ]);

    const vendors = vendorRows
      .slice(1)
      .map((r) => ({
        vendor_id: safeStr(r?.[0]).trim(),
        nama_vendor: safeStr(r?.[1]).trim(),
        kategori: safeStr(r?.[2]).trim(),
        top_hari: safeStr(r?.[14]).trim(),
        status: safeStr(r?.[15]).trim() || "ACTIVE",
      }))
      .filter((v) => v.vendor_id && v.nama_vendor);

    const logByMr = new Map<string, { rowNumber: number; log_id: string; no_po: string; vendor_id: string; status_terima: string }>();
    const poEntries: Array<{
      rowNumber: number;
      log_id: string;
      mr_id: string;
      project_id: string;
      no_po: string;
      no_sj: string;
      vendor_id: string;
      tgl_kirim: string;
      status_terima: string;
    }> = [];

    logRows.slice(1).forEach((r, idx) => {
      const rowNumber = idx + 2;
      const log_id = safeStr(r?.[0]).trim();
      const mr_id = safeStr(r?.[1]).trim();
      const project_id = safeStr(r?.[2]).trim();
      const no_po = safeStr(r?.[3]).trim();
      const no_sj = safeStr(r?.[4]).trim();
      const vendor_id = safeStr(r?.[5]).trim();
      const tgl_kirim = safeStr(r?.[6]).trim();
      const status_terima = safeStr(r?.[9]).trim();

      if (mr_id && !logByMr.has(mr_id)) {
        logByMr.set(mr_id, { rowNumber, log_id, no_po, vendor_id, status_terima });
      }
      if (no_po) {
        poEntries.push({
          rowNumber,
          log_id,
          mr_id,
          project_id,
          no_po,
          no_sj,
          vendor_id,
          tgl_kirim,
          status_terima,
        });
      }
    });

    const mrItems = mrRows
      .slice(1)
      .map((r, idx) => {
        const mr_id = safeStr(r?.[0]).trim();
        const linkedLog = logByMr.get(mr_id);
        return {
          rowNumber: idx + 2,
          mr_id,
          tanggal: safeStr(r?.[1]).trim(),
          project_id: safeStr(r?.[2]).trim(),
          nama_item: safeStr(r?.[3]).trim(),
          qty: safeStr(r?.[4]).trim(),
          satuan: safeStr(r?.[5]).trim(),
          prioritas: safeStr(r?.[6]).trim(),
          status_mr: safeStr(r?.[7]).trim() || "PENDING",
          linked_no_po: linkedLog?.no_po || "",
          linked_vendor_id: linkedLog?.vendor_id || "",
          linked_log_id: linkedLog?.log_id || "",
          status_terima: linkedLog?.status_terima || "",
        };
      })
      .filter((m) => m.mr_id || m.nama_item);

    return NextResponse.json({
      mrItems,
      vendors,
      poList: poEntries.reverse(),
    });
  } catch (err) {
    console.error("PO GET ERROR:", err);
    return NextResponse.json(
      { error: "Gagal memuat data PO." },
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
    const mr_id = safeStr(body?.mr_id).trim();
    const project_id = safeStr(body?.project_id).trim();
    const vendor_id = safeStr(body?.vendor_id).trim();
    const mrRowNumber = Number(body?.mrRowNumber);

    if (!mr_id || !project_id || !vendor_id) {
      return NextResponse.json(
        { error: "mr_id, project_id, dan vendor_id wajib diisi." },
        { status: 400 }
      );
    }

    const sheets = getSheetsClient(true);
    const logRows = await safeGetValues(sheets, sheetId, "LOGISTIK!A1:K1000");

    const existingLogIds = logRows
      .slice(1)
      .map((r) => safeStr(r?.[0]).trim())
      .filter(Boolean);

    const no_po =
      safeStr(body?.no_po).trim() ||
      buildDefaultPoNumber(project_id, existingLogIds.length + 1);

    const tgl_kirim = safeStr(body?.tgl_kirim).trim();
    const status_terima =
      safeStr(body?.status_terima).trim() ||
      `PO Terbit (Tgl PO: ${new Date().toISOString().slice(0, 10)}) - Belum Ada SJ/GR`;
    const file_url = safeStr(body?.file_url).trim();

    // Cek apakah baris LOGISTIK untuk mr_id ini sudah ada
    let matchedRowNumber: number | null = null;
    let matchedLogId = "";
    logRows.slice(1).forEach((r, idx) => {
      if (safeStr(r?.[1]).trim() === mr_id && matchedRowNumber === null) {
        matchedRowNumber = idx + 2;
        matchedLogId = safeStr(r?.[0]).trim();
      }
    });

    if (matchedRowNumber !== null) {
      await sheets.spreadsheets.values.update({
        spreadsheetId: sheetId,
        range: `LOGISTIK!C${matchedRowNumber}:K${matchedRowNumber}`,
        valueInputOption: "USER_ENTERED",
        requestBody: {
          values: [
            [
              project_id,
              no_po,
              safeStr(logRows[matchedRowNumber - 1]?.[4]).trim(),
              vendor_id,
              tgl_kirim,
              safeStr(logRows[matchedRowNumber - 1]?.[7]).trim(),
              safeStr(logRows[matchedRowNumber - 1]?.[8]).trim(),
              status_terima,
              file_url || safeStr(logRows[matchedRowNumber - 1]?.[10]).trim(),
            ],
          ],
        },
      });
    } else {
      matchedLogId = generateNextLogId(existingLogIds);
      await sheets.spreadsheets.values.append({
        spreadsheetId: sheetId,
        range: "LOGISTIK!A:K",
        valueInputOption: "USER_ENTERED",
        requestBody: {
          values: [
            [
              matchedLogId,
              mr_id,
              project_id,
              no_po,
              "",
              vendor_id,
              tgl_kirim,
              "",
              "",
              status_terima,
              file_url,
            ],
          ],
        },
      });
    }

    // Update status di MATERIAL_REQUESTS menjadi ORDERED jika rowNumber valid
    if (Number.isInteger(mrRowNumber) && mrRowNumber >= 2) {
      await sheets.spreadsheets.values.update({
        spreadsheetId: sheetId,
        range: `MATERIAL_REQUESTS!H${mrRowNumber}`,
        valueInputOption: "USER_ENTERED",
        requestBody: { values: [["ORDERED"]] },
      });
    }

    return NextResponse.json(
      { ok: true, no_po, log_id: matchedLogId, mr_id, vendor_id },
      { status: 201 }
    );
  } catch (err) {
    console.error("PO POST ERROR:", err);
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Gagal menerbitkan PO.",
      },
      { status: 500 }
    );
  }
}
