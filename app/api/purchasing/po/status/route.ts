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
  ISSUED: [
    "ACKNOWLEDGED",
    "PARTIALLY_RECEIVED",
    "RECEIVED",
    "CLOSED",
    "CANCELLED",
  ],
  ACKNOWLEDGED: ["PARTIALLY_RECEIVED", "RECEIVED", "CLOSED"],
  PARTIALLY_RECEIVED: ["RECEIVED", "CLOSED"],
  RECEIVED: ["CLOSED"],
};

const ORDERED_PO_STATUSES = new Set([
  "ISSUED",
  "ACKNOWLEDGED",
  "PARTIALLY_RECEIVED",
  "RECEIVED",
  "CLOSED",
]);

const INACTIVE_PO_STATUSES = new Set([
  "DRAFT",
  "PENDING_APPROVAL",
  "SUBMITTED",
  "PROCESSING",
  "INCOMPLETE_ITEMS",
  "CANCELLED",
  "REJECTED",
]);

function safeStr(v: unknown): string {
  return typeof v === "string" ? v.trim() : v == null ? "" : String(v).trim();
}

function normKey(v: unknown): string {
  return safeStr(v).toUpperCase();
}

function normItem(v: unknown): string {
  return safeStr(v).toUpperCase().replace(/\s+/g, " ").trim();
}

function toNum(v: unknown, fallback = 0): number {
  if (typeof v === "number") {
    return Number.isFinite(v) ? v : fallback;
  }

  const raw = safeStr(v).replace(/[^\d.,-]/g, "");
  if (!raw) return fallback;

  const normalized =
    raw.includes(",") && raw.includes(".")
      ? raw.replace(/\./g, "").replace(",", ".")
      : raw.includes(",")
        ? raw.replace(",", ".")
        : raw;

  const n = Number(normalized);
  return Number.isFinite(n) ? n : fallback;
}

function formatStampWib(date = new Date()): string {
  return date
    .toLocaleString("sv-SE", {
      timeZone: "Asia/Jakarta",
    })
    .slice(0, 16);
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

function mrLineKey(mrId: unknown, lineId: unknown): string {
  const mr = normKey(mrId);
  const line = normKey(lineId);
  return mr && line ? `${mr}::${line}` : "";
}

function mrItemFallbackKey(
  mrId: unknown,
  kodeItem: unknown,
  namaItem: unknown
): string {
  const mr = normKey(mrId);
  const item = normKey(kodeItem) || normItem(namaItem);
  return mr && item ? `${mr}::ITEM::${item}` : "";
}

function hasVerifiedReceipt(logRow: string[]): boolean {
  const receivedDate = safeStr(logRow?.[7]);
  const receivedQty = toNum(logRow?.[8], 0);
  const statusText = normKey(logRow?.[9]);
  if (receivedDate || receivedQty > 0) return true;
  return (
    statusText.includes("RECEIVED") ||
    statusText.includes("DITERIMA") ||
    statusText.includes("SELESAI")
  );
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
    const allowZeroPrice = body?.allowZeroPrice === true;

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
        {
          error: "Alasan pembatalan PO wajib diisi (min. 5 karakter).",
        },
        { status: 400 }
      );
    }

    const sheets = getSheets();

    const [poRes, poItemsRes, logRes, mrRes] = await Promise.all([
      sheets.spreadsheets.values.get({
        spreadsheetId: SHEET_ID,
        range: `${PO_TAB}!A1:R2000`,
      }),
      sheets.spreadsheets.values.get({
        spreadsheetId: SHEET_ID,
        range: `${PO_ITEMS_TAB}!A1:N8000`,
      }),
      sheets.spreadsheets.values.get({
        spreadsheetId: SHEET_ID,
        range: `${LOG_TAB}!A1:K2000`,
      }),
      sheets.spreadsheets.values.get({
        spreadsheetId: SHEET_ID,
        range: `${MR_TAB}!A1:O3000`,
      }),
    ]);

    const poRows = poRes.data.values ?? [];
    const poItemRows = poItemsRes.data.values ?? [];
    const logRows = logRes.data.values ?? [];
    const mrRows = mrRes.data.values ?? [];

    const poIdx = poRows.findIndex(
      (r, idx) => idx > 0 && normKey(r?.[0]) === normKey(no_po)
    );

    if (poIdx === -1) {
      return NextResponse.json(
        { error: `PO ${no_po} tidak ditemukan.` },
        { status: 404 }
      );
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

    if (targetStatus === "CANCELLED" && currentStatus === "ISSUED") {
      const existingPoLogs = logRows
        .slice(1)
        .filter((r) => normKey(r?.[3]) === normKey(no_po));
      if (existingPoLogs.some((r) => hasVerifiedReceipt(r))) {
        return NextResponse.json(
          {
            error: `PO ${no_po} tidak dapat dibatalkan karena sudah terdapat catatan penerimaan barang di ${LOG_TAB}.`,
          },
          { status: 409 }
        );
      }
    }

    const totalPo = toNum(po[12], 0);

    if (
      ["APPROVED", "ISSUED"].includes(targetStatus) &&
      totalPo <= 0 &&
      !allowZeroPrice
    ) {
      return NextResponse.json(
        {
          error: `PO ${no_po} bernilai Rp0. Lengkapi harga item atau gunakan pengecualian harga nol yang memang telah disetujui.`,
        },
        { status: 400 }
      );
    }

    const matchedItems = poItemRows
      .slice(1)
      .filter((r) => normKey(r?.[0]) === normKey(no_po));

    if (
      ["APPROVED", "ISSUED"].includes(targetStatus) &&
      matchedItems.length === 0
    ) {
      return NextResponse.json(
        {
          error: `PO ${no_po} belum memiliki rincian di ${PO_ITEMS_TAB}.`,
        },
        { status: 400 }
      );
    }

    const stamp = formatStampWib();
    const oldAudit = safeStr(po[17]);

    const auditEntry =
      `[${currentStatus}->${targetStatus} by ${actor} @ ${stamp} WIB` +
      `${note ? `: ${note}` : ""}` +
      `${allowZeroPrice && totalPo <= 0 ? " | ZERO_PRICE_EXCEPTION" : ""}]`;

    const nextAudit = oldAudit ? `${oldAudit} | ${auditEntry}` : auditEntry;

    await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId: SHEET_ID,
      requestBody: {
        valueInputOption: "USER_ENTERED",
        data: [
          {
            range: `${PO_TAB}!O${poRowNumber}`,
            values: [[targetStatus]],
          },
          {
            range: `${PO_TAB}!R${poRowNumber}`,
            values: [[nextAudit]],
          },
        ],
      },
    });

    let matchedLogId = "";
    const syncErrors: string[] = [];

    if (targetStatus === "ISSUED") {
      try {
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
          const existingLog = logRows[logIdx] ?? [];

          matchedLogId = safeStr(existingLog[0]);
          const existingStatusTerima = safeStr(existingLog[9]);
          const nextStatusTerima =
            existingStatusTerima ||
            `PO ISSUED (Tgl PO: ${stamp.slice(0, 10)}) - Belum Ada SJ/GR`;

          await sheets.spreadsheets.values.update({
            spreadsheetId: SHEET_ID,
            range: `${LOG_TAB}!C${logRowNum}:K${logRowNum}`,
            valueInputOption: "USER_ENTERED",
            requestBody: {
              values: [
                [
                  projectId,
                  no_po,
                  safeStr(existingLog[4]),
                  vendorId,
                  estDate,
                  safeStr(existingLog[7]),
                  safeStr(existingLog[8]),
                  nextStatusTerima,
                  fileUrl || safeStr(existingLog[10]),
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
      } catch (error) {
        console.error("PO LOGISTIK SYNC ERROR:", error);
        syncErrors.push(
          `Sinkronisasi LOGISTIK gagal: ${
            error instanceof Error ? error.message : "Unknown error"
          }`
        );
      }
    }

    if (targetStatus === "CANCELLED" && currentStatus === "ISSUED") {
      try {
        const logIdx = logRows.findIndex(
          (r, idx) => idx > 0 && normKey(r?.[3]) === normKey(no_po)
        );
        if (logIdx !== -1) {
          const logRowNum = logIdx + 1;
          matchedLogId = safeStr(logRows[logIdx]?.[0]);
          await sheets.spreadsheets.values.update({
            spreadsheetId: SHEET_ID,
            range: `${LOG_TAB}!J${logRowNum}`,
            valueInputOption: "USER_ENTERED",
            requestBody: {
              values: [[`PO CANCELLED (${stamp.slice(0, 10)}) - ${note}`]],
            },
          });
        }
      } catch (error) {
        console.error("PO LOGISTIK CANCEL SYNC ERROR:", error);
        syncErrors.push(
          `Update status batal di LOGISTIK gagal: ${
            error instanceof Error ? error.message : "Unknown error"
          }`
        );
      }
    }

    if (targetStatus === "ISSUED" || targetStatus === "CANCELLED") {
      try {
        const poStatusByNumber = new Map<string, string>();

        for (let i = 1; i < poRows.length; i++) {
          const row = poRows[i] ?? [];
          const number = normKey(row[0]);
          if (!number) continue;
          poStatusByNumber.set(number, normKey(row[14]) || "DRAFT");
        }

        poStatusByNumber.set(normKey(no_po), targetStatus);

        const orderedByLine = new Map<string, number>();
        const orderedByFallback = new Map<string, number>();

        for (let i = 1; i < poItemRows.length; i++) {
          const item = poItemRows[i] ?? [];
          const itemPoNumber = normKey(item[0]);
          if (!itemPoNumber) continue;

          const itemPoStatus = poStatusByNumber.get(itemPoNumber) || "";

          if (
            !ORDERED_PO_STATUSES.has(itemPoStatus) ||
            INACTIVE_PO_STATUSES.has(itemPoStatus)
          ) {
            continue;
          }

          const mrId = item[2];
          const kodeItem = item[3];
          const namaItem = item[4];
          const qtyPo = Math.max(0, toNum(item[8], 0));
          const lineId = item[13];

          if (qtyPo <= 0) continue;

          const lineKey = mrLineKey(mrId, lineId);

          if (lineKey) {
            orderedByLine.set(
              lineKey,
              (orderedByLine.get(lineKey) || 0) + qtyPo
            );
          } else {
            const fallbackKey = mrItemFallbackKey(mrId, kodeItem, namaItem);
            if (fallbackKey) {
              orderedByFallback.set(
                fallbackKey,
                (orderedByFallback.get(fallbackKey) || 0) + qtyPo
              );
            }
          }
        }

        const mrUpdates: Array<{
          range: string;
          values: string[][];
        }> = [];

        for (let i = 1; i < mrRows.length; i++) {
          const mr = mrRows[i] ?? [];

          const mrId = mr[0];
          const namaItem = mr[3];
          const qtyMr = Math.max(0, toNum(mr[4], 0));
          const currentMrStatus = normKey(mr[7]);
          const kodeItem = mr[12]; // M
          const lineId = mr[13]; // N

          if (!normKey(mrId) || qtyMr <= 0) continue;

          if (
            !["APPROVED", "PARTIALLY_ORDERED", "ORDERED"].includes(
              currentMrStatus
            )
          ) {
            continue;
          }

          const lineKey = mrLineKey(mrId, lineId);
          const fallbackKey = mrItemFallbackKey(mrId, kodeItem, namaItem);

          const orderedQty = lineKey
            ? orderedByLine.get(lineKey) || 0
            : orderedByFallback.get(fallbackKey) || 0;

          let nextMrStatus = currentMrStatus;

          if (orderedQty >= qtyMr) {
            nextMrStatus = "ORDERED";
          } else if (orderedQty > 0) {
            nextMrStatus = "PARTIALLY_ORDERED";
          } else {
            nextMrStatus = "APPROVED";
          }

          if (nextMrStatus !== currentMrStatus) {
            mrUpdates.push({
              range: `${MR_TAB}!H${i + 1}`,
              values: [[nextMrStatus]],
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
      } catch (error) {
        console.error("PO MR SYNC ERROR:", error);
        syncErrors.push(
          `Sinkronisasi MR gagal: ${
            error instanceof Error ? error.message : "Unknown error"
          }`
        );
      }
    }

    if (syncErrors.length > 0) {
      return NextResponse.json(
        {
          ok: true,
          partial_sync: true,
          no_po,
          previousStatus: currentStatus,
          status_po: targetStatus,
          actor,
          log_id: matchedLogId,
          decidedAt: stamp,
          audit_log: nextAudit,
          warning:
            "Status PO berhasil diperbarui, tetapi sebagian sinkronisasi data belum berhasil.",
          syncErrors,
        },
        { status: 207 }
      );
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
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal memperbarui status PO.",
      },
      { status: 500 }
    );
  }
}
