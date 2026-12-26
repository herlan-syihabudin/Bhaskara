export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getSheets, SHEET_ID } from "@/lib/googleSheets";

const TAB_MR = (process.env.GS_TAB_MR || "MATERIAL_REQUESTS").trim();

function safeStr(v: unknown): string {
  return typeof v === "string" ? v.trim() : v == null ? "" : String(v).trim();
}

function normStatus(raw: string): string {
  const s = safeStr(raw).toUpperCase();
  if (!s || s === "PENDING" || s === "PENDING REVIEW" || s === "PENDING_REVIEW") {
    return "PENDING_REVIEW";
  }
  return s;
}

function formatStampWib(date = new Date()): string {
  return date
    .toLocaleString("sv-SE", { timeZone: "Asia/Jakarta" })
    .slice(0, 16);
}

export async function POST(req: NextRequest) {
  try {
    if (!SHEET_ID) {
      return NextResponse.json(
        { error: "GS_SHEET_ID belum diatur." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const rowNumber = Number(body?.rowNumber);
    const mrId = safeStr(body?.mr_id);
    const action = safeStr(body?.action).toUpperCase(); // "APPROVED" | "REJECTED" | "PENDING"
    const note = safeStr(body?.note);
    const actor = safeStr(body?.actor);
    const expectedStatus = safeStr(body?.expectedStatus);
    const allowEmptyNeedBy = Boolean(body?.allowEmptyNeedBy);

    if (!["APPROVED", "REJECTED", "PENDING"].includes(action)) {
      return NextResponse.json(
        { error: "Action status tidak valid." },
        { status: 400 }
      );
    }

    if (!actor) {
      return NextResponse.json(
        { error: "Nama approver wajib diisi." },
        { status: 400 }
      );
    }

    if (action === "REJECTED" && !note) {
      return NextResponse.json(
        { error: "Alasan penolakan wajib diisi." },
        { status: 400 }
      );
    }

    const sheets = getSheets();
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: `${TAB_MR}!A1:P3000`,
    });
    const rows = res.data.values ?? [];
    if (rows.length <= 1) {
      return NextResponse.json(
        { error: "Data MATERIAL_REQUESTS kosong." },
        { status: 404 }
      );
    }

    let targetRow = rowNumber;
    if (!targetRow || targetRow < 2) {
      const foundIdx = rows.findIndex(
        (r, idx) => idx > 0 && safeStr(r?.[0]) === mrId
      );
      if (foundIdx === -1) {
        return NextResponse.json(
          { error: `MR ${mrId} tidak ditemukan.` },
          { status: 404 }
        );
      }
      targetRow = foundIdx + 1;
    }

    const existing = rows[targetRow - 1] ?? [];
    const currentRawStatus = safeStr(existing[7]) || "PENDING_REVIEW";
    const currentStatus = normStatus(currentRawStatus);

    // 1. Cegah double approval bersamaan (Optimistic Concurrency Check)
    if (expectedStatus && currentStatus !== normStatus(expectedStatus)) {
      return NextResponse.json(
        {
          error: `Status MR sudah berubah menjadi ${currentStatus} oleh pengguna lain. Silakan refresh data.`,
          currentStatus,
        },
        { status: 409 }
      );
    }

    // Jika bukan dari PENDING_REVIEW / SUBMITTED / UNDER_REVIEW, tolak approval/reject ulang
    if (
      (action === "APPROVED" || action === "REJECTED") &&
      !["PENDING_REVIEW", "SUBMITTED", "UNDER_REVIEW"].includes(currentStatus)
    ) {
      return NextResponse.json(
        {
          error: `MR sudah berstatus ${currentStatus} dan tidak bisa diproses ulang.`,
          currentStatus,
        },
        { status: 409 }
      );
    }

    // 2. Guard Need-by Date (kolom J = index 9)
    const needByDate = safeStr(existing[9]);
    if (action === "APPROVED" && !needByDate) {
      if (!allowEmptyNeedBy || !note) {
        return NextResponse.json(
          {
            error:
              "Tanggal dibutuhkan (Need-by Date) masih kosong. Lengkapi tanggal terlebih dahulu, atau centang pengecualian dan isi alasannya.",
          },
          { status: 400 }
        );
      }
    }

    const oldCatatan = safeStr(existing[11]);
    const stamp = formatStampWib();
    const exceptionTag =
      action === "APPROVED" && !needByDate && allowEmptyNeedBy
        ? " [PENGECUALIAN NEED-BY KOSONG]"
        : "";
    const auditEntry = `[${currentStatus}->${action} by ${actor} @ ${stamp} WIB${exceptionTag}${
      note ? `: ${note}` : ""
    }]`;
    const nextCatatan = oldCatatan ? `${oldCatatan} | ${auditEntry}` : auditEntry;

    // Kolom H = status (7), Kolom L = catatan (11), Kolom M = approver_id (12)
    await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId: SHEET_ID,
      requestBody: {
        valueInputOption: "USER_ENTERED",
        data: [
          { range: `${TAB_MR}!H${targetRow}`, values: [[action]] },
          { range: `${TAB_MR}!L${targetRow}`, values: [[nextCatatan]] },
          { range: `${TAB_MR}!M${targetRow}`, values: [[actor]] },
        ],
      },
    });

    return NextResponse.json({
      ok: true,
      mr_id: mrId || safeStr(existing[0]),
      rowNumber: targetRow,
      previousStatus: currentStatus,
      status: action,
      approver: actor,
      decidedAt: stamp,
      catatan: nextCatatan,
    });
  } catch (err) {
    console.error("MR STATUS POST ERROR:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui status Material Request." },
      { status: 500 }
    );
  }
}
