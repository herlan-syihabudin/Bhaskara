export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getSheets, SHEET_ID } from "@/lib/googleSheets";
import {
  ALLOWED_PO_TRANSITIONS,
  accumulateOfficialOrderedQty,
  buildMrItemFallbackKey,
  buildMrLineKey,
  computeNextMrStatus,
  formatStampWib,
  hasVerifiedReceiptInLog,
  normKey,
  safeStr,
  toNum,
} from "@/lib/purchasing/poWorkflowRules";

const PO_TAB = (process.env.GS_TAB_PO || "PO_REGISTER").trim();
const PO_ITEMS_TAB = (process.env.GS_TAB_PO_ITEMS || "PO_ITEMS").trim();
const LOG_TAB = (process.env.GS_TAB_LOGISTIK || "LOGISTIK").trim();
const MR_TAB = (process.env.GS_TAB_MR || "MATERIAL_REQUESTS").trim();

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
    const rawAction = normKey(body?.action || body?.status_po);
    const isReconcile = rawAction === "RECONCILE" || rawAction === "RETRY";
    const targetStatus = normKey(body?.status_po || body?.action);
    const rawActor = safeStr(body?.actor);
    const note = safeStr(body?.note);
    const expectedStatus = normKey(body?.expectedStatus);

    if (!no_po || (!targetStatus && !isReconcile)) {
      return NextResponse.json(
        { error: "no_po dan status_po/action wajib diisi." },
        { status: 400 }
      );
    }

    if (!rawActor) {
      return NextResponse.json(
        { error: "Nama actor / approver wajib diisi." },
        { status: 400 }
      );
    }

    const actorTag = `${rawActor} (UNVERIFIED_CLIENT)`;

    if (!isReconcile && targetStatus === "CANCELLED" && note.length < 5) {
      return NextResponse.json(
        { error: "Alasan pembatalan PO wajib diisi (min. 5 karakter)." },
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
    const effectiveTargetStatus = isReconcile ? currentStatus : targetStatus;

    if (!isReconcile && expectedStatus && currentStatus !== expectedStatus) {
      return NextResponse.json(
        {
          error: `Status PO ${no_po} sudah berubah menjadi ${currentStatus}. Silakan refresh.`,
          currentStatus,
        },
        { status: 409 }
      );
    }

    if (!isReconcile) {
      const allowed = ALLOWED_PO_TRANSITIONS[currentStatus] ?? [];
      if (!allowed.includes(effectiveTargetStatus)) {
        return NextResponse.json(
          {
            error: `Transisi status PO tidak diizinkan: ${currentStatus} -> ${effectiveTargetStatus}.`,
            currentStatus,
          },
          { status: 409 }
        );
      }

      if (effectiveTargetStatus === "CANCELLED" && currentStatus === "ISSUED") {
        const existingPoLogs = logRows
          .slice(1)
          .filter((r) => normKey(r?.[3]) === normKey(no_po));
        if (existingPoLogs.some((r) => hasVerifiedReceiptInLog(r))) {
          return NextResponse.json(
            {
              error: `PO ${no_po} tidak dapat dibatalkan karena sudah terdapat catatan penerimaan barang di ${LOG_TAB}.`,
            },
            { status: 409 }
          );
        }
      }

      const totalPo = toNum(po[12], 0);
      if (["APPROVED", "ISSUED"].includes(effectiveTargetStatus) && totalPo <= 0) {
        return NextResponse.json(
          {
            error: `PO ${no_po} bernilai Rp0. Otorisasi harga nol dari browser tidak diizinkan tanpa autentikasi/RBAC server-side.`,
          },
          { status: 400 }
        );
      }

      const matchedItems = poItemRows
        .slice(1)
        .filter((r) => normKey(r?.[0]) === normKey(no_po));

      if (["APPROVED", "ISSUED"].includes(effectiveTargetStatus)) {
        if (matchedItems.length === 0) {
          return NextResponse.json(
            { error: `PO ${no_po} belum memiliki rincian di ${PO_ITEMS_TAB}.` },
            { status: 400 }
          );
        }
        const hasInvalidItem = matchedItems.some(
          (it) => toNum(it?.[8], 0) <= 0 || toNum(it?.[9], 0) < 0
        );
        if (hasInvalidItem) {
          return NextResponse.json(
            {
              error: `PO ${no_po} memiliki baris item dengan qty_po <= 0 atau harga negatif di ${PO_ITEMS_TAB}.`,
            },
            { status: 400 }
          );
        }
      }
    } else if (!["ISSUED", "CANCELLED"].includes(currentStatus)) {
      return NextResponse.json(
        {
          error: `Aksi RECONCILE hanya didukung untuk PO berstatus ISSUED atau CANCELLED (saat ini: ${currentStatus}).`,
        },
        { status: 400 }
      );
    }

    const stamp = formatStampWib();
    const oldAudit = safeStr(po[17]);
    const auditEntry = isReconcile
      ? `[RECONCILE ${currentStatus} by ${actorTag} @ ${stamp} WIB${note ? `: ${note}` : ""}]`
      : `[${currentStatus}->${effectiveTargetStatus} by ${actorTag} @ ${stamp} WIB${note ? `: ${note}` : ""}]`;
    const nextAudit = oldAudit ? `${oldAudit} | ${auditEntry}` : auditEntry;

    if (isReconcile) {
      await sheets.spreadsheets.values.update({
        spreadsheetId: SHEET_ID,
        range: `${PO_TAB}!R${poRowNumber}`,
        valueInputOption: "USER_ENTERED",
        requestBody: { values: [[nextAudit]] },
      });
    } else {
      await sheets.spreadsheets.values.batchUpdate({
        spreadsheetId: SHEET_ID,
        requestBody: {
          valueInputOption: "USER_ENTERED",
          data: [
            {
              range: `${PO_TAB}!O${poRowNumber}`,
              values: [[effectiveTargetStatus]],
            },
            {
              range: `${PO_TAB}!R${poRowNumber}`,
              values: [[nextAudit]],
            },
          ],
        },
      });
    }

    let matchedLogId = "";
    const syncErrors: string[] = [];

    if (effectiveTargetStatus === "ISSUED") {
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
          const hasReceipt = hasVerifiedReceiptInLog(existingLog);
          const updateData: Array<{ range: string; values: string[][] }> = [
            { range: `${LOG_TAB}!C${logRowNum}`, values: [[projectId]] },
            { range: `${LOG_TAB}!F${logRowNum}`, values: [[vendorId]] },
            { range: `${LOG_TAB}!G${logRowNum}`, values: [[estDate]] },
          ];

          if (!hasReceipt && !safeStr(existingLog[9])) {
            updateData.push({
              range: `${LOG_TAB}!J${logRowNum}`,
              values: [[`PO ISSUED (Tgl PO: ${stamp.slice(0, 10)}) - Belum Ada SJ/GR`]],
            });
          }
          if (!safeStr(existingLog[10]) && fileUrl) {
            updateData.push({
              range: `${LOG_TAB}!K${logRowNum}`,
              values: [[fileUrl]],
            });
          }

          await sheets.spreadsheets.values.batchUpdate({
            spreadsheetId: SHEET_ID,
            requestBody: {
              valueInputOption: "USER_ENTERED",
              data: updateData,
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

    if (effectiveTargetStatus === "CANCELLED") {
      try {
        const logIdx = logRows.findIndex(
          (r, idx) => idx > 0 && normKey(r?.[3]) === normKey(no_po)
        );
        if (logIdx !== -1) {
          const logRowNum = logIdx + 1;
          const existingLog = logRows[logIdx] ?? [];
          matchedLogId = safeStr(existingLog[0]);
          if (!hasVerifiedReceiptInLog(existingLog)) {
            await sheets.spreadsheets.values.update({
              spreadsheetId: SHEET_ID,
              range: `${LOG_TAB}!J${logRowNum}`,
              valueInputOption: "USER_ENTERED",
              requestBody: {
                values: [[`PO CANCELLED (${stamp.slice(0, 10)}) - ${note || "RECONCILE"}`]],
              },
            });
          }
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

    if (effectiveTargetStatus === "ISSUED" || effectiveTargetStatus === "CANCELLED") {
      try {
        const poStatusByNumber = new Map<string, string>();
        for (let i = 1; i < poRows.length; i++) {
          const row = poRows[i] ?? [];
          const number = normKey(row[0]);
          if (!number) continue;
          poStatusByNumber.set(number, normKey(row[14]) || "DRAFT");
        }
        poStatusByNumber.set(normKey(no_po), effectiveTargetStatus);

        const ordered = accumulateOfficialOrderedQty(
          poStatusByNumber,
          poItemRows
        );

        const mrUpdates: Array<{ range: string; values: string[][] }> = [];

        for (let i = 1; i < mrRows.length; i++) {
          const mr = mrRows[i] ?? [];
          const mrId = mr[0];
          const namaItem = mr[3];
          const qtyMr = Math.max(0, toNum(mr[4], 0));
          const currentMrStatus = normKey(mr[7]);
          const kodeItem = mr[12];
          const lineId = mr[13];

          if (!normKey(mrId) || qtyMr <= 0) continue;

          const lineKey = buildMrLineKey(mrId, lineId);
          const fallbackKey = buildMrItemFallbackKey(mrId, kodeItem, namaItem);
          const orderedQty = lineKey
            ? ordered.byLine.get(lineKey) ?? 0
            : ordered.byFallback.get(fallbackKey) ?? 0;

          const nextMrStatus = computeNextMrStatus(
            currentMrStatus,
            qtyMr,
            orderedQty
          );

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
          reconciled: isReconcile,
          no_po,
          previousStatus: currentStatus,
          status_po: effectiveTargetStatus,
          actor: actorTag,
          log_id: matchedLogId,
          decidedAt: stamp,
          audit_log: nextAudit,
          warning:
            "Status PO berhasil diperbarui, tetapi sebagian sinkronisasi data belum berhasil dan perlu RETRY/RECONCILE.",
          syncErrors,
        },
        { status: 207 }
      );
    }

    return NextResponse.json({
      ok: true,
      reconciled: isReconcile,
      no_po,
      previousStatus: currentStatus,
      status_po: effectiveTargetStatus,
      actor: actorTag,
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
