export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getSheets, SHEET_ID } from "@/lib/googleSheets";

const PO_TAB = (process.env.GS_TAB_PO || "PO_REGISTER").trim();

const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  DRAFT: ["PENDING_APPROVAL", "CANCELLED"],
  INCOMPLETE_ITEMS: ["DRAFT", "CANCELLED"],
  PENDING_APPROVAL: ["APPROVED", "REJECTED", "DRAFT"],
  SUBMITTED: ["PENDING_APPROVAL", "APPROVED", "ISSUED", "REJECTED", "CANCELLED"],
  APPROVED: ["ISSUED", "CANCELLED"],
  ISSUED: ["ACKNOWLEDGED", "PARTIALLY_RECEIVED", "RECEIVED", "CANCELLED"],
  ACKNOWLEDGED: ["PARTIALLY_RECEIVED", "RECEIVED", "CANCELLED"],
  PARTIALLY_RECEIVED: ["RECEIVED", "CLOSED"],
  RECEIVED: ["CLOSED"],
  REJECTED: ["DRAFT"],
  CANCELLED: [],
  CLOSED: [],
};

function safeStr(v: unknown): string {
  return typeof v === "string" ? v.trim() : v == null ? "" : String(v).trim();
}

function normPoStatus(raw: string): string {
  const s = safeStr(raw).toUpperCase().replace(/\s+/g, "_");
  return s || "DRAFT";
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

function isFinalOrReceivingStatus(statusTerima: string): boolean {
  const s = statusTerima.trim().toUpperCase();
  return (
    s.startsWith("PARTIAL") ||
    s.startsWith("RECEIVED") ||
    s.startsWith("DONE") ||
    s.startsWith("SELESAI") ||
    s.includes("DITERIMA")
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
    const rowNumber = Number(body?.rowNumber);
    const nextStatus = normPoStatus(body?.action || body?.status);
    const expectedStatus = body?.expectedStatus
      ? normPoStatus(body.expectedStatus)
      : "";
    const actor = safeStr(body?.actor);
    const note = safeStr(body?.note);

    if (!no_po && (!Number.isInteger(rowNumber) || rowNumber < 2)) {
      return NextResponse.json(
        { error: "no_po atau rowNumber wajib diisi." },
        { status: 400 }
      );
    }

    if (!actor) {
      return NextResponse.json(
        { error: "Nama approver/PIC wajib diisi untuk audit trail." },
        { status: 400 }
      );
    }

    if (["REJECTED", "CANCELLED"].includes(nextStatus) && !note) {
      return NextResponse.json(
        { error: `Alasan wajib diisi untuk status ${nextStatus}.` },
        { status: 400 }
      );
    }

    const sheets = getSheets();
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: `${PO_TAB}!A1:R2000`,
    });
    const rows = res.data.values ?? [];
    if (rows.length <= 1) {
      return NextResponse.json(
        { error: `Tab ${PO_TAB} kosong.` },
        { status: 404 }
      );
    }

    let targetRow = rowNumber;
    const rowMatchesPo =
      Number.isInteger(targetRow) &&
      targetRow >= 2 &&
      (!no_po ||
        safeStr(rows[targetRow - 1]?.[0]).toUpperCase() === no_po.toUpperCase());

    if (!rowMatchesPo) {
      const idx = rows.findIndex(
        (r, i) =>
          i > 0 && safeStr(r?.[0]).toUpperCase() === no_po.toUpperCase()
      );
      if (idx === -1) {
        return NextResponse.json(
          { error: `PO ${no_po} tidak ditemukan.` },
          { status: 404 }
        );
      }
      targetRow = idx + 1;
    }

    const existing = rows[targetRow - 1] ?? [];
    const poNumber = safeStr(existing[0]) || no_po;
    const mr_id = safeStr(existing[2]);
    const project_id = safeStr(existing[3]);
    const vendor_id = safeStr(existing[4]);
    const tgl_kirim_est = safeStr(existing[13]);
    const file_url = safeStr(existing[15]);
    const currentStatus = normPoStatus(existing[14]); // Kolom O = status_po

    // Anti double approval / race condition
    if (expectedStatus && currentStatus !== expectedStatus) {
      return NextResponse.json(
        {
          error: `Status PO sudah berubah menjadi ${currentStatus} oleh pengguna lain. Silakan refresh.`,
          currentStatus,
        },
        { status: 409 }
      );
    }

    const allowed = ALLOWED_TRANSITIONS[currentStatus] ?? [];
    if (!allowed.includes(nextStatus)) {
      return NextResponse.json(
        {
          error: `Transisi status tidak diizinkan: ${currentStatus} → ${nextStatus}.`,
          allowedNext: allowed,
        },
        { status: 400 }
      );
    }

    const stamp = new Date().toISOString().slice(0, 16).replace("T", " ");
    const prevLog = safeStr(existing[17]); // Kolom R = audit_log
    const auditEntry = `[${currentStatus}->${nextStatus} by ${actor} @ ${stamp}${
      note ? `: ${note}` : ""
    }]`;
    const nextLog = prevLog ? `${prevLog} | ${auditEntry}` : auditEntry;

    await Promise.all([
      sheets.spreadsheets.values.update({
        spreadsheetId: SHEET_ID,
        range: `${PO_TAB}!O${targetRow}`,
        valueInputOption: "USER_ENTERED",
        requestBody: { values: [[nextStatus]] },
      }),
      sheets.spreadsheets.values.update({
        spreadsheetId: SHEET_ID,
        range: `${PO_TAB}!R${targetRow}`,
        valueInputOption: "USER_ENTERED",
        requestBody: { values: [[nextLog]] },
      }),
    ]);

    // Auto-sync ke LOGISTIK & kunci MR=ORDERED hanya saat PO resmi diterbitkan (ISSUED)
    if (nextStatus === "ISSUED") {
      try {
        const [logRes, mrRes] = await Promise.all([
          sheets.spreadsheets.values.get({
            spreadsheetId: SHEET_ID,
            range: "LOGISTIK!A1:K2000",
          }),
          sheets.spreadsheets.values.get({
            spreadsheetId: SHEET_ID,
            range: "MATERIAL_REQUESTS!A1:H1000",
          }),
        ]);

        const logRows = logRes.data.values ?? [];
        const existingLogIdx = logRows.findIndex(
          (r, i) =>
            i > 0 &&
            (safeStr(r?.[3]).toUpperCase() === poNumber.toUpperCase() ||
              (!safeStr(r?.[3]) && safeStr(r?.[1]) === mr_id))
        );

        const defaultStatusTerima = `PO Terbit (Tgl: ${stamp.slice(
          0,
          10
        )}) - Belum Ada SJ/GR`;

        if (existingLogIdx === -1) {
          const logId = generateNextLogId(
            logRows.slice(1).map((r) => safeStr(r?.[0]))
          );
          await sheets.spreadsheets.values.append({
            spreadsheetId: SHEET_ID,
            range: "LOGISTIK!A:K",
            valueInputOption: "USER_ENTERED",
            insertDataOption: "INSERT_ROWS",
            requestBody: {
              values: [
                [
                  logId,
                  mr_id,
                  project_id,
                  poNumber,
                  "",
                  vendor_id,
                  tgl_kirim_est,
                  "",
                  "",
                  defaultStatusTerima,
                  file_url,
                ],
              ],
            },
          });
        } else {
          const logRowNum = existingLogIdx + 1;
          const existingLog = logRows[existingLogIdx] ?? [];
          const existingStatusTerima = safeStr(existingLog[9]);
          const statusTerima = isFinalOrReceivingStatus(existingStatusTerima)
            ? existingStatusTerima
            : defaultStatusTerima;

          await sheets.spreadsheets.values.update({
            spreadsheetId: SHEET_ID,
            range: `LOGISTIK!C${logRowNum}:K${logRowNum}`,
            valueInputOption: "USER_ENTERED",
            requestBody: {
              values: [
                [
                  project_id,
                  poNumber,
                  safeStr(existingLog[4]),
                  vendor_id,
                  tgl_kirim_est,
                  safeStr(existingLog[7]),
                  safeStr(existingLog[8]),
                  statusTerima,
                  file_url || safeStr(existingLog[10]),
                ],
              ],
            },
          });
        }

        // Update status MR menjadi ORDERED jika sebelumnya APPROVED
        if (mr_id) {
          const mrRows = mrRes.data.values ?? [];
          const mrIdx = mrRows.findIndex(
            (r, i) =>
              i > 0 && safeStr(r?.[0]).toUpperCase() === mr_id.toUpperCase()
          );
          if (mrIdx > 0) {
            const mrStatusNow = safeStr(mrRows[mrIdx]?.[7]).toUpperCase();
            if (mrStatusNow === "APPROVED" || mrStatusNow === "PENDING") {
              await sheets.spreadsheets.values.update({
                spreadsheetId: SHEET_ID,
                range: `MATERIAL_REQUESTS!H${mrIdx + 1}`,
                valueInputOption: "USER_ENTERED",
                requestBody: { values: [["ORDERED"]] },
              });
            }
          }
        }
      } catch (syncErr) {
        console.warn("LOGISTIK/MR SYNC WARN:", syncErr);
      }
    }

    return NextResponse.json({
      ok: true,
      no_po: poNumber,
      previousStatus: currentStatus,
      status_po: nextStatus,
      audit_log: nextLog,
    });
  } catch (err) {
    console.error("PO STATUS ERROR:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui status PO." },
      { status: 500 }
    );
  }
}
