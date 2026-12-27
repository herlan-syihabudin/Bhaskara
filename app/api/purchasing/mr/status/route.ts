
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

  if (
    !s ||
    s === "PENDING" ||
    s === "PENDING REVIEW" ||
    s === "PENDING_REVIEW"
  ) {
    return "PENDING_REVIEW";
  }

  return s;
}

function formatStampWib(date = new Date()): string {
  return date
    .toLocaleString("sv-SE", { timeZone: "Asia/Jakarta" })
    .slice(0, 16);
}

const REVIEW_STATUSES = [
  "PENDING_REVIEW",
  "SUBMITTED",
  "UNDER_REVIEW",
];

export async function POST(req: NextRequest) {
  try {
    if (!SHEET_ID) {
      return NextResponse.json(
        { error: "GS_SHEET_ID belum diatur." },
        { status: 500 }
      );
    }

    const body = await req.json();

    const rowNumberRaw = Number(body?.rowNumber);
    const rowNumber =
      Number.isInteger(rowNumberRaw) && rowNumberRaw >= 2
        ? rowNumberRaw
        : null;

    const mrId = safeStr(body?.mr_id);
    const mrLineId = safeStr(body?.mr_line_id);
    const action = safeStr(body?.action).toUpperCase();
    const note = safeStr(body?.note);
    const actor = safeStr(body?.actor);
    const expectedStatus = safeStr(body?.expectedStatus);
    const allowEmptyNeedBy = body?.allowEmptyNeedBy === true;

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

    if (!mrId && !mrLineId && !rowNumber) {
      return NextResponse.json(
        {
          error:
            "Identitas MR wajib dikirim melalui mr_id, mr_line_id, atau rowNumber.",
        },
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
      range: `${TAB_MR}!A1:Q3000`,
    });

    const rows = res.data.values ?? [];

    if (rows.length <= 1) {
      return NextResponse.json(
        { error: "Data MATERIAL_REQUESTS kosong." },
        { status: 404 }
      );
    }

    // Identifikasi target secara spesifik.
    let targetIndex = -1;

    if (rowNumber !== null) {
      targetIndex = rowNumber - 1;

      if (targetIndex >= rows.length) {
        return NextResponse.json(
          { error: "Nomor baris MR tidak ditemukan." },
          { status: 404 }
        );
      }

      const selected = rows[targetIndex] ?? [];

      if (mrId && safeStr(selected[0]) !== mrId) {
        return NextResponse.json(
          {
            error:
              "MR ID tidak sesuai dengan nomor baris yang dikirim.",
          },
          { status: 409 }
        );
      }

      if (
        mrLineId &&
        safeStr(selected[15]) !== mrLineId
      ) {
        return NextResponse.json(
          {
            error:
              "MR Line ID tidak sesuai dengan nomor baris yang dikirim.",
          },
          { status: 409 }
        );
      }
    } else if (mrLineId) {
      const matches: number[] = [];

      rows.forEach((r, idx) => {
        if (idx > 0 && safeStr(r?.[15]) === mrLineId) {
          matches.push(idx);
        }
      });

      if (matches.length === 0) {
        return NextResponse.json(
          { error: `MR Line ID ${mrLineId} tidak ditemukan.` },
          { status: 404 }
        );
      }

      if (matches.length > 1) {
        return NextResponse.json(
          { error: "MR Line ID ditemukan lebih dari satu kali." },
          { status: 409 }
        );
      }

      targetIndex = matches[0];
    } else {
      const matches: number[] = [];

      rows.forEach((r, idx) => {
        if (idx > 0 && safeStr(r?.[0]) === mrId) {
          matches.push(idx);
        }
      });

      if (matches.length === 0) {
        return NextResponse.json(
          { error: `MR ${mrId} tidak ditemukan.` },
          { status: 404 }
        );
      }

      if (matches.length > 1) {
        return NextResponse.json(
          {
            error:
              "MR memiliki beberapa baris item. Kirim rowNumber atau mr_line_id agar approval tidak salah sasaran.",
          },
          { status: 400 }
        );
      }

      targetIndex = matches[0];
    }

    const targetRow = targetIndex + 1;
    const existing = rows[targetIndex] ?? [];

    const existingMrId = safeStr(existing[0]);
    const existingLineId = safeStr(existing[15]);

    if (mrId && existingMrId !== mrId) {
      return NextResponse.json(
        { error: "MR ID tidak cocok dengan data baris." },
        { status: 409 }
      );
    }

    const currentRawStatus =
      safeStr(existing[7]) || "PENDING_REVIEW";

    const currentStatus = normStatus(currentRawStatus);

    // Optimistic concurrency check.
    if (
      expectedStatus &&
      currentStatus !== normStatus(expectedStatus)
    ) {
      return NextResponse.json(
        {
          error: `Status MR sudah berubah menjadi ${currentStatus} oleh pengguna lain. Silakan refresh data.`,
          currentStatus,
        },
        { status: 409 }
      );
    }

    // Semua keputusan hanya boleh dilakukan saat MR masih dalam antrean review.
    if (!REVIEW_STATUSES.includes(currentStatus)) {
      return NextResponse.json(
        {
          error: `MR sudah berstatus ${currentStatus} dan tidak bisa diproses ulang.`,
          currentStatus,
        },
        { status: 409 }
      );
    }

    // Need-by Date: kolom J, index 9.
    const needByDate = safeStr(existing[9]);

    if (action === "APPROVED" && !needByDate) {
      if (!allowEmptyNeedBy || !note) {
        return NextResponse.json(
          {
            error:
              "Tanggal dibutuhkan (Need-by Date) masih kosong. Lengkapi tanggal terlebih dahulu, atau aktifkan pengecualian dan isi alasannya.",
          },
          { status: 400 }
        );
      }
    }

    const oldCatatan = safeStr(existing[11]);
    const stamp = formatStampWib();

    const exceptionTag =
      action === "APPROVED" &&
      !needByDate &&
      allowEmptyNeedBy
        ? " [PENGECUALIAN NEED-BY KOSONG]"
        : "";

    const auditEntry =
      `[${currentStatus}->${action} by ${actor} @ ${stamp} WIB${exceptionTag}` +
      `${note ? `: ${note}` : ""}]`;

    const nextCatatan = oldCatatan
      ? `${oldCatatan} | ${auditEntry}`
      : auditEntry;

    // Simpan PENDING sebagai status kanonis PENDING_REVIEW.
    const nextStatus =
      action === "PENDING" ? "PENDING_REVIEW" : action;

    // H = status, L = catatan, M = approver_id.
    await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId: SHEET_ID,
      requestBody: {
        valueInputOption: "USER_ENTERED",
        data: [
          {
            range: `${TAB_MR}!H${targetRow}`,
            values: [[nextStatus]],
          },
          {
            range: `${TAB_MR}!L${targetRow}`,
            values: [[nextCatatan]],
          },
          {
            range: `${TAB_MR}!M${targetRow}`,
            values: [[actor]],
          },
        ],
      },
    });

    return NextResponse.json({
      ok: true,
      mr_id: existingMrId,
      mr_line_id: existingLineId,
      rowNumber: targetRow,
      previousStatus: currentStatus,
      status: nextStatus,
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
