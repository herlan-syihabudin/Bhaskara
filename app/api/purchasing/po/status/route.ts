export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getSheets, SHEET_ID } from "@/lib/googleSheets";

const PO_TAB = (process.env.GS_TAB_PO || "PO_REGISTER").trim();
const PO_ITEMS_TAB = (process.env.GS_TAB_PO_ITEMS || "PO_ITEMS").trim();
const LOG_TAB = (process.env.GS_TAB_LOGISTIK || "LOGISTIK").trim();
const MR_TAB = (process.env.GS_TAB_MR || "MATERIAL_REQUESTS").trim();

const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  DRAFT: ["PENDING_APPROVAL", "CANCELLED"],
  PENDING_APPROVAL: ["APPROVED", "DRAFT", "CANCELLED"],
  SUBMITTED: ["APPROVED", "DRAFT", "CANCELLED"],
  APPROVED: ["ISSUED", "CANCELLED"],
  ISSUED: ["ACKNOWLEDGED", "PARTIALLY_RECEIVED", "RECEIVED", "CLOSED"],
  ACKNOWLEDGED: ["PARTIALLY_RECEIVED", "RECEIVED", "CLOSED"],
  PARTIALLY_RECEIVED: ["RECEIVED", "CLOSED"],
  RECEIVED: ["CLOSED"],
};

function safeStr(v: unknown): string {
  return typeof v === "string" ? v.trim() : v == null ? "" : String(v).trim();
}

function normKey(v: unknown): string {
  return safeStr(v).toUpperCase();
}

function toNum(v: unknown, fallback = 0): number {
  if (typeof v === "number") return Number.isFinite(v) ? v : fallback;
  const n = Number(safeStr(v).replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) ? n : fallback;
}

function formatStampWib(date = new Date()): string {
  return date.toLocaleString("sv-SE", { timeZone: "Asia/Jakarta" }).slice(0, 16);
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

export async function POST(req: NextRequest) {
  try {
    if (!SHEET_ID) {
      return NextResponse.json(
        { error: "Environment GS_SHEET_ID belum diatur." },
        { status: 500 }
      );
    }

    const body = await req.json().catch(() => null);
    const no_po = safeStr(body?.no_po);
    const targetStatus = normKey(body?.status_po || body?.action);
    const actor = safeStr(body?.actor);
    const note = safeStr(body?.note);
    const expectedStatus = normKey(body?.expectedStatus);
    const allowZeroPrice = Boolean(body?.allowZeroPrice);

    if (!no_po || !targetStatus) {
      return NextResponse.json(
        { error: "no_po dan status_po wajib diisi." },
        { status: 400 }
      );
    }

    if (!actor) {
      return NextResponse.json(
        { error: "Nama actor / approver wajib diisi." },
        { status: 400 }
      );
    }

    if (targetStatus === "CANCELLED" && note.length < 5) {
      return NextResponse.json(
        { error: "Alasan pembatalan PO wajib diisi (min. 5 karakter)." },
        { status: 400 }
      );
    }

    const sheets = getSheets();
    const [poRes, poItemsRes, logRes, mrRes] = await Promise.all([
      sheets.spreadsheets.values.get({ spreadsheetId: SHEET_ID, range: `${PO_TAB}!A1:R2000` }),
      sheets.spreadsheets.values.get({ spreadsheetId: SHEET_ID, range: `${PO_ITEMS_TAB}!A1:N8000` }),
      sheets.spreadsheets.values.get({ spreadsheetId: SHEET_ID, range: `${LOG_TAB}!A1:K2000` }),
      sheets.spreadsheets.values.get({ spreadsheetId: SHEET_ID, range: `${MR_TAB}!A1:P3000` }),
    ]);

    const poRows = poRes.data.values ?? [];
    const poItemRows = poItemsRes.data.values ?? [];
    const logRows = logRes.data.values ?? [];
    const mrRows = mrRes.data.values ?? [];

    const poIdx = poRows.findIndex((r, idx) => idx > 0 && normKey(r?.[0]) === normKey(no_po));
    if (poIdx === -1) {
      return NextResponse.json({ error: `PO ${no_po} tidak ditemukan.` }, { status: 404 });
    }

    const poRowNumber = poIdx + 1;
    const po = poRows[poIdx] ?? [];
    const currentStatus = normKey(po[14]) || "DRAFT";

    if (expectedStatus && currentStatus !== expectedStatus) {
      return NextResponse.json(
        {
          error: `Status PO ${no_po} sudah berubah menjadi ${currentStatus}. Silakan refresh.`,
          currentStatus,
        },
        { status: 409 }
      );
    }

    const allowed = ALLOWED_TRANSITIONS[currentStatus] ?? [];
    if (!allowed.includes(targetStatus)) {
      return NextResponse.json(
        {
          error: `Transisi status PO tidak diizinkan: ${currentStatus} -> ${targetStatus}.`,
          currentStatus,
        },
        { status: 409 }
      );
    }

    const totalPo = toNum(po[12], 0);
    if (
      ["APPROVED", "ISSUED"].includes(targetStatus) &&
      totalPo <= 0 &&
      !allowZeroPrice
    ) {
      return NextResponse.json(
        {
          error: `PO ${no_po} bernilai Rp0. Lengkapi harga item atau centang allowZeroPrice sebelum approve/issue.`,
        },
        { status: 400 }
      );
    }

    const matchedItems = poItemRows
      .slice(1)
      .filter((r) => normKey(r?.[0]) === normKey(no_po));
    if (["APPROVED", "ISSUED"].includes(targetStatus) && matchedItems.length === 0) {
      return NextResponse.json(
        { error: `PO ${no_po} belum memiliki rincian di ${PO_ITEMS_TAB}.` },
        { status: 400 }
      );
    }

    const stamp = formatStampWib();
    const oldAudit = safeStr(po[17]);
    const auditEntry = `[${currentStatus}->${targetStatus} by ${actor} @ ${stamp} WIB${note ? `: ${note}` : ""}]`;
    const nextAudit = oldAudit ? `${oldAudit} | ${auditEntry}` : auditEntry;

    await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId: SHEET_ID,
      requestBody: {
        valueInputOption: "USER_ENTERED",
        data: [
          { range: `${PO_TAB}!O${poRowNumber}`, values: [[targetStatus]] },
          { range: `${PO_TAB}!R${poRowNumber}`, values: [[nextAudit]] },
        ],
      },
    });

    // Sinkronisasi LOGISTIK & MR hanya saat resmi ISSUED
    let matchedLogId = "";
    if (targetStatus === "ISSUED") {
      const mrIdHeader = safeStr(po[2]);
      const projectId = safeStr(po[3]);
      const vendorId = safeStr(po[4]);
      const estDate = safeStr(po[13]);
      const fileUrl = safeStr(po[15]);

      const logIdx = logRows.findIndex(
        (r, idx) => idx > 0 && normKey(r?.[3]) === normKey(no_po)
      );

      if (logIdx !== -1) {
        const logRowNum = logIdx + 1;
        matchedLogId = safeStr(logRows[logIdx]?.[0]);
        const existingStatusTerima = safeStr(logRows[logIdx]?.[9]);
        const nextStatusTerima =
          existingStatusTerima || `PO ISSUED (Tgl PO: ${stamp.slice(0, 10)}) - Belum Ada SJ/GR`;

        await sheets.spreadsheets.values.update({
          spreadsheetId: SHEET_ID,
          range: `${LOG_TAB}!C${logRowNum}:K${logRowNum}`,
          valueInputOption: "USER_ENTERED",
          requestBody: {
            values: [
              [
                projectId,
                no_po,
                safeStr(logRows[logIdx]?.[4]),
                vendorId,
                estDate,
                safeStr(logRows[logIdx]?.[7]),
                safeStr(logRows[logIdx]?.[8]),
                nextStatusTerima,
                fileUrl || safeStr(logRows[logIdx]?.[10]),
              ],
            ],
          },
        });
      } else {
        const existingIds = logRows
          .slice(1)
          .map((r) => safeStr(r?.[0]))
          .filter(Boolean);
        matchedLogId = generateNextLogId(existingIds);
        await sheets.spreadsheets.values.append({
          spreadsheetId: SHEET_ID,
          range: `${LOG_TAB}!A:K`,
          valueInputOption: "USER_ENTERED",
          insertDataOption: "INSERT_ROWS",
          requestBody: {
            values: [
              [
                matchedLogId,
                mrIdHeader,
                projectId,
                no_po,
                "",
                vendorId,
                estDate,
                "",
                "",
                `PO ISSUED (Tgl PO: ${stamp.slice(0, 10)}) - Belum Ada SJ/GR`,
                fileUrl,
              ],
            ],
          },
        });
      }

      // Kumpulkan semua MR ID yang terkait di PO_ITEMS + header
      const linkedMrIds = new Set<string>();
      if (mrIdHeader) linkedMrIds.add(normKey(mrIdHeader));
      for (const it of matchedItems) {
        const mk = normKey(it?.[2]);
        if (mk) linkedMrIds.add(mk);
      }

      const mrUpdates: Array<{ range: string; values: string[][] }> = [];
      for (let i = 1; i < mrRows.length; i++) {
        const mk = normKey(mrRows[i]?.[0]);
        if (!linkedMrIds.has(mk)) continue;
        const curMrStatus = normKey(mrRows[i]?.[7]);
        if (curMrStatus === "APPROVED" || curMrStatus === "PARTIALLY_ORDERED") {
          mrUpdates.push({
            range: `${MR_TAB}!H${i + 1}`,
            values: [["ORDERED"]],
          });
        }
      }

      if (mrUpdates.length > 0) {
        await sheets.spreadsheets.values.batchUpdate({
          spreadsheetId: SHEET_ID,
          requestBody: {
            valueInputOption: "USER_ENTERED",
            data: mrUpdates,
          },
        });
      }
    }

    return NextResponse.json({
      ok: true,
      no_po,
      previousStatus: currentStatus,
      status_po: targetStatus,
      actor,
      log_id: matchedLogId,
      decidedAt: stamp,
      audit_log: nextAudit,
    });
  } catch (err) {
    console.error("PO STATUS POST ERROR:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memperbarui status PO." },
      { status: 500 }
    );
  }
}
