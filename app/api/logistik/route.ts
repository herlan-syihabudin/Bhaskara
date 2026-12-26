export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getSheets, SHEET_ID } from "@/lib/googleSheets";

const TAB_LOGISTIK = (process.env.GS_TAB_LOGISTIK || "LOGISTIK").trim();
const TAB_PO = (process.env.GS_TAB_PO || "PO_REGISTER").trim();
const TAB_MR = (process.env.GS_TAB_MR || "MATERIAL_REQUESTS").trim();
const TAB_VENDOR = (process.env.GS_TAB_VENDOR || "MASTER_VENDOR").trim();
const TAB_PROJECTS = (process.env.GS_TAB_PROJECTS || "PROJECTS").trim();
const TAB_AUDIT = (process.env.GS_TAB_LOGISTICS_AUDIT || "LOGISTICS_AUDIT_LOG").trim();

function safeStr(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

function toNum(v: unknown, fallback = 0): number {
  if (typeof v === "number") return Number.isFinite(v) ? v : fallback;
  const cleaned = safeStr(v).replace(",", ".").replace(/[^\d.-]/g, "");
  if (!cleaned) return fallback;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : fallback;
}

function normPo(v: unknown): string {
  return safeStr(v).trim().toUpperCase().replace(/\s+/g, "");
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
  sheets: ReturnType<typeof getSheets>,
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

async function safeAppendAudit(
  sheets: ReturnType<typeof getSheets>,
  spreadsheetId: string,
  row: (string | number)[]
) {
  try {
    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: `${TAB_AUDIT}!A:J`,
      valueInputOption: "USER_ENTERED",
      requestBody: { values: [row] },
    });
  } catch {
    // Jika tab LOGISTICS_AUDIT_LOG belum dibuat, jangan gagalkan transaksi GR
  }
}

function isPoAllowedForGr(statusPo: string): boolean {
  const s = statusPo.trim().toUpperCase();
  if (!s) return true; // Fallback data legacy yang belum tercatat di PO_REGISTER
  return (
    s === "ISSUED" ||
    s === "PARTIALLY_RECEIVED" ||
    s === "RECEIVED" ||
    s === "ON_DELIVERY"
  );
}

function resolveStatusKode(input: {
  status_po: string;
  no_sj: string;
  qty_dipesan: number;
  qty_terima: number;
  status_terima: string;
}):
  | "CANCELLED"
  | "WAITING_DELIVERY"
  | "IN_TRANSIT"
  | "PARTIALLY_RECEIVED"
  | "RECEIVED" {
  const poUpper = input.status_po.trim().toUpperCase();
  const stUpper = input.status_terima.trim().toUpperCase();

  if (poUpper === "CANCELLED" || poUpper === "BATAL") return "CANCELLED";
  if (stUpper.includes("PARTIAL")) return "PARTIALLY_RECEIVED";
  if (
    stUpper.includes("RECEIVED") ||
    stUpper.includes("DELIVERED") ||
    stUpper.includes("DITERIMA") ||
    stUpper.includes("SELESAI")
  ) {
    if (input.qty_dipesan > 0 && input.qty_terima > 0 && input.qty_terima < input.qty_dipesan) {
      return "PARTIALLY_RECEIVED";
    }
    return "RECEIVED";
  }
  if (input.no_sj) return "IN_TRANSIT";
  return "WAITING_DELIVERY";
}

/* ============================================================
   GET /api/logistik?project_id=...
   ============================================================ */
export async function GET(req: NextRequest) {
  try {
    if (!SHEET_ID) {
      return NextResponse.json(
        { error: "Environment GS_SHEET_ID belum diatur." },
        { status: 500 }
      );
    }

    const projectIdFilter = safeStr(req.nextUrl.searchParams.get("project_id"))
      .trim()
      .toLowerCase();

    const sheets = getSheets();
    const logRows = await safeGetValues(sheets, SHEET_ID, `${TAB_LOGISTIK}!A1:Z500`);
    if (logRows.length === 0) {
      return NextResponse.json({ items: [], totalRawRows: 0, projects: {} });
    }

    const [mrRows, vendorRows, projectRows, poRows] = await Promise.all([
      safeGetValues(sheets, SHEET_ID, `${TAB_MR}!A1:L500`),
      safeGetValues(sheets, SHEET_ID, `${TAB_VENDOR}!A1:Q500`),
      safeGetValues(sheets, SHEET_ID, `${TAB_PROJECTS}!A1:C300`),
      safeGetValues(sheets, SHEET_ID, `${TAB_PO}!A1:Q1000`),
    ]);

    const mrMap = new Map<
      string,
      { nama_item: string; qty: string; satuan: string; project_id: string }
    >();
    mrRows.slice(1).forEach((r) => {
      const mrId = safeStr(r?.[0]).trim();
      if (!mrId) return;
      mrMap.set(mrId, {
        nama_item: safeStr(r?.[3]).trim(),
        qty: safeStr(r?.[4]).trim(),
        satuan: safeStr(r?.[5]).trim(),
        project_id: safeStr(r?.[2]).trim(),
      });
    });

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

    const poMap = new Map<
      string,
      {
        qty_po: number;
        status_po: string;
        tgl_kirim_est: string;
        created_at: string;
      }
    >();
    for (const r of poRows.slice(1)) {
      const key = normPo(r?.[0]);
      if (!key) continue;
      poMap.set(key, {
        qty_po: toNum(r?.[6], 0),
        tgl_kirim_est: safeStr(r?.[13]).trim(),
        status_po: safeStr(r?.[14]).trim() || "SUBMITTED",
        created_at: safeStr(r?.[16]).trim(),
      });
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
        const no_po = safeStr(r?.[idxNoPo]).trim();
        const no_sj = safeStr(r?.[idxNoSj]).trim();
        const vendor_id = safeStr(r?.[idxVendor]).trim();
        const mrInfo = mrMap.get(mr_id);
        const poInfo = poMap.get(normPo(no_po));
        const project_id =
          safeStr(r?.[idxProject]).trim() || mrInfo?.project_id || "";

        const qty_terima_num = toNum(r?.[idxQtyTerima], 0);
        const qty_mr_num = toNum(mrInfo?.qty, 0);
        const qty_dipesan = poInfo?.qty_po || qty_mr_num;
        const qty_dikirim = no_sj ? Math.max(qty_terima_num, qty_dipesan) : 0;
        const qty_outstanding = Math.max(0, qty_dipesan - qty_terima_num);
        const status_terima = safeStr(r?.[idxStatus]).trim();
        const status_po = poInfo?.status_po || "";

        const status_kode = resolveStatusKode({
          status_po,
          no_sj,
          qty_dipesan,
          qty_terima: qty_terima_num,
          status_terima,
        });

        return {
          rowNumber,
          log_id,
          mr_id,
          project_id,
          project_name: projectMap.get(project_id.toLowerCase()) ?? "",
          no_po,
          no_sj,
          vendor_id,
          tgl_po: poInfo?.created_at ? poInfo.created_at.slice(0, 10) : "",
          tgl_kirim: safeStr(r?.[idxTglKirim]).trim() || poInfo?.tgl_kirim_est || "",
          tgl_terima: safeStr(r?.[idxTglTerima]).trim(),
          qty_terima: safeStr(r?.[idxQtyTerima]).trim(),
          qty_dipesan,
          qty_dikirim,
          qty_diterima_kumulatif: qty_terima_num,
          qty_outstanding,
          status_po,
          status_kode,
          can_gr: isPoAllowedForGr(status_po),
          status_terima,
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
    if (!SHEET_ID) {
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

    const qtyNum = Number(body?.qty_terima);
    if (
      body?.qty_terima === "" ||
      body?.qty_terima == null ||
      Number.isNaN(qtyNum) ||
      qtyNum <= 0
    ) {
      return NextResponse.json(
        { error: "qty_terima wajib diisi dan harus lebih dari 0." },
        { status: 400 }
      );
    }

    const no_sj = safeStr(body?.no_sj).trim();
    const tgl_terima =
      safeStr(body?.tgl_terima).trim() || new Date().toISOString().slice(0, 10);

    const rawMode = safeStr(body?.mode).trim().toUpperCase();
    const mode: "PARTIAL" | "RECEIVED" =
      rawMode === "PARTIAL" ? "PARTIAL" : "RECEIVED";

    const catatan = safeStr(body?.catatan).trim();
    const incomingFileUrl = safeStr(body?.file_url).trim();
    const actor = safeStr(body?.actor).trim() || "Logistics/Site";
    const allowOverReceipt = Boolean(body?.allow_over_receipt);
    const overReceiptReason = safeStr(body?.over_receipt_reason).trim();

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

    const sheets = getSheets();

    const [existingRowRes, poRows, mrRows] = await Promise.all([
      sheets.spreadsheets.values.get({
        spreadsheetId: SHEET_ID,
        range: `${TAB_LOGISTIK}!A${rowNumber}:L${rowNumber}`,
      }),
      safeGetValues(sheets, SHEET_ID, `${TAB_PO}!A1:Q1000`),
      safeGetValues(sheets, SHEET_ID, `${TAB_MR}!A1:H500`),
    ]);

    const existingRow = existingRowRes.data.values?.[0] ?? [];

    const expectedLogId = safeStr(body?.log_id).trim();
    const expectedMrId = safeStr(body?.mr_id).trim();
    const expectedProjectId = safeStr(body?.project_id).trim();

    const actualLogId = safeStr(existingRow[0]).trim();
    const actualMrId = safeStr(existingRow[1]).trim();
    const actualProjectId = safeStr(existingRow[2]).trim();
    const actualNoPo = safeStr(existingRow[3]).trim();

    if (expectedLogId && actualLogId && expectedLogId !== actualLogId) {
      return NextResponse.json(
        { error: "Konflik baris LOGISTIK (log_id tidak cocok). Silakan refresh." },
        { status: 409 }
      );
    }
    if (expectedMrId && actualMrId && expectedMrId !== actualMrId) {
      return NextResponse.json(
        { error: "Konflik baris LOGISTIK (mr_id tidak cocok). Silakan refresh." },
        { status: 409 }
      );
    }
    if (
      expectedProjectId &&
      actualProjectId &&
      expectedProjectId !== actualProjectId
    ) {
      return NextResponse.json(
        { error: "Konflik baris LOGISTIK (project_id tidak cocok). Silakan refresh." },
        { status: 409 }
      );
    }

    // GATE 1: Cek status PO di PO_REGISTER
    const poRow = poRows
      .slice(1)
      .find((r) => normPo(r?.[0]) === normPo(actualNoPo));
    const statusPo = safeStr(poRow?.[14]).trim();
    if (poRow && !isPoAllowedForGr(statusPo)) {
      return NextResponse.json(
        {
          error: `GR ditolak: PO ${actualNoPo} masih berstatus ${statusPo}. Terbitkan PO (ISSUED) terlebih dahulu.`,
        },
        { status: 400 }
      );
    }

    // GATE 2: Over-receipt validation
    const qtyPo = toNum(poRow?.[6], 0);
    const mrRow = mrRows
      .slice(1)
      .find((r) => safeStr(r?.[0]).trim() === actualMrId);
    const qtyMr = toNum(mrRow?.[4], 0);
    const qtyDipesan = qtyPo || qtyMr;

    if (qtyDipesan > 0 && qtyNum > qtyDipesan) {
      if (!allowOverReceipt || !overReceiptReason) {
        return NextResponse.json(
          {
            error: `Over-receipt ditolak: Qty diterima (${qtyNum}) melebihi qty pesanan (${qtyDipesan}).`,
          },
          { status: 400 }
        );
      }
    }

    const status_terima =
      safeStr(body?.status_terima).trim() ||
      (mode === "PARTIAL"
        ? `Partial GR (SJ: ${no_sj || "-"})`
        : `Diterima (GR) - SJ: ${no_sj || "-"}`);

    const existingFileUrl = safeStr(existingRow[10]).trim();
    const finalFileUrl = incomingFileUrl || existingFileUrl;

    const existingCatatan = safeStr(existingRow[11]).trim();
    const noteSuffix =
      allowOverReceipt && overReceiptReason
        ? `[OVER-RECEIPT: ${overReceiptReason}]`
        : "";
    const finalCatatan = [catatan || existingCatatan, noteSuffix]
      .filter(Boolean)
      .join(" | ");

    await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId: SHEET_ID,
      requestBody: {
        valueInputOption: "USER_ENTERED",
        data: [
          { range: `${TAB_LOGISTIK}!E${rowNumber}`, values: [[no_sj]] },
          {
            range: `${TAB_LOGISTIK}!H${rowNumber}:L${rowNumber}`,
            values: [
              [tgl_terima, qtyNum, status_terima, finalFileUrl, finalCatatan],
            ],
          },
        ],
      },
    });

    // Audit trail non-blocking
    await safeAppendAudit(sheets, SHEET_ID, [
      new Date().toISOString(),
      actor,
      mode === "PARTIAL" ? "GR_PARTIAL" : "GR_RECEIVED",
      actualLogId,
      actualNoPo,
      actualMrId,
      actualProjectId,
      JSON.stringify({
        no_sj: safeStr(existingRow[4]).trim(),
        qty_terima: safeStr(existingRow[8]).trim(),
        status_terima: safeStr(existingRow[9]).trim(),
      }),
      JSON.stringify({
        no_sj,
        qty_terima: qtyNum,
        status_terima,
      }),
      finalCatatan,
    ]);

    // Sinkronkan status MR menjadi RECEIVED saat Full GR
    if (mode === "RECEIVED" && actualMrId) {
      const mrIdx = mrRows
        .slice(1)
        .findIndex((r) => safeStr(r?.[0]).trim() === actualMrId);
      if (mrIdx !== -1) {
        const mrRowNum = mrIdx + 2;
        await sheets.spreadsheets.values.update({
          spreadsheetId: SHEET_ID,
          range: `${TAB_MR}!H${mrRowNum}`,
          valueInputOption: "USER_ENTERED",
          requestBody: { values: [["RECEIVED"]] },
        });
      }
    }

    return NextResponse.json({
      ok: true,
      rowNumber,
      mode,
      no_sj,
      tgl_terima,
      status_terima,
      qty_terima: qtyNum,
      qty_dipesan: qtyDipesan,
      qty_outstanding: Math.max(0, qtyDipesan - qtyNum),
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
