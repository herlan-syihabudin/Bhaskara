export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getSheets, SHEET_ID } from "@/lib/googleSheets";

const TAB_MR = (process.env.GS_TAB_MR || "MATERIAL_REQUESTS").trim();

function safeStr(v: unknown): string {
  return typeof v === "string" ? v.trim() : v == null ? "" : String(v).trim();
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
    const actor = safeStr(body?.actor) || "Purchasing/Approver";

    if (!["APPROVED", "REJECTED", "PENDING"].includes(action)) {
      return NextResponse.json(
        { error: "Action status tidak valid." },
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
      range: `${TAB_MR}!A1:P1000`,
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
    const oldCatatan = safeStr(existing[11]);
    const stamp = new Date().toISOString().slice(0, 16).replace("T", " ");
    const auditEntry = `[${action} by ${actor} @ ${stamp}${
      note ? `: ${note}` : ""
    }]`;
    const nextCatatan = oldCatatan ? `${oldCatatan} | ${auditEntry}` : auditEntry;

    // Kolom H = status (index 7), Kolom L = catatan (index 11)
    await Promise.all([
      sheets.spreadsheets.values.update({
        spreadsheetId: SHEET_ID,
        range: `${TAB_MR}!H${targetRow}`,
        valueInputOption: "USER_ENTERED",
        requestBody: { values: [[action]] },
      }),
      sheets.spreadsheets.values.update({
        spreadsheetId: SHEET_ID,
        range: `${TAB_MR}!L${targetRow}`,
        valueInputOption: "USER_ENTERED",
        requestBody: { values: [[nextCatatan]] },
      }),
    ]);

    return NextResponse.json({
      ok: true,
      mr_id: mrId || safeStr(existing[0]),
      rowNumber: targetRow,
      status: action,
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
