
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getSheets, SHEET_ID } from "@/lib/googleSheets";

const TAB_MR = (process.env.GS_TAB_MR || "MATERIAL_REQUESTS").trim();

const REVIEW_STATUSES = new Set([
  "PENDING_REVIEW",
  "SUBMITTED",
  "UNDER_REVIEW",
]);

function safeStr(v: unknown): string {
  return typeof v === "string"
    ? v.trim()
    : v == null
      ? ""
      : String(v).trim();
}

function normKey(v: unknown): string {
  return safeStr(v).toUpperCase();
}

function normStatus(raw: unknown): string {
  const status = normKey(raw);

  if (
    !status ||
    status === "PENDING" ||
    status === "PENDING REVIEW"
  ) {
    return "PENDING_REVIEW";
  }

  return status;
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

    const body = await req.json().catch(() => null);

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Payload request tidak valid." },
        { status: 400 }
      );
    }

    const rowNumberRaw = Number(body.rowNumber);
    const rowNumber =
      Number.isInteger(rowNumberRaw) && rowNumberRaw >= 2
        ? rowNumberRaw
        : null;

    const mrId = safeStr(body.mr_id);
    const mrLineId = safeStr(body.mr_line_id);
    const action = normKey(body.action);
    const note = safeStr(body.note);
    const actor = safeStr(body.actor);
    const expectedStatus = normStatus(body.expectedStatus);
    const allowEmptyNeedBy = body.allowEmptyNeedBy === true;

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

    if (!mrId && !mrLineId && rowNumber === null) {
      return NextResponse.json(
        {
          error:
            "Identitas MR wajib dikirim melalui mr_id, mr_line_id, atau rowNumber.",
        },
        { status: 400 }
      );
    }

    if (action === "REJECTED" && note.length < 5) {
      return NextResponse.json(
        { error: "Alasan penolakan wajib diisi minimal 5 karakter." },
        { status: 400 }
      );
    }

    if (allowEmptyNeedBy && note.length < 5) {
      return NextResponse.json(
        {
          error:
            "Alasan pengecualian need-by wajib diisi minimal 5 karakter.",
        },
        { status: 400 }
      );
    }

    const sheets = getSheets();

    // MATERIAL_REQUESTS menggunakan kontrak A:O.
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: `${TAB_MR}!A1:O3000`,
    });

    const rows = res.data.values ?? [];

    if (rows.length <= 1) {
      return NextResponse.json(
        { error: "Data MATERIAL_REQUESTS kosong." },
        { status: 404 }
      );
    }

    let targetIndex = -1;

    // Prioritas identifikasi: rowNumber, mr_line_id, lalu mr_id.
    if (rowNumber !== null) {
      targetIndex = rowNumber - 1;

      if (targetIndex >= rows.length) {
        return NextResponse.json(
          { error: "Nomor baris MR tidak ditemukan." },
          { status: 404 }
        );
      }
    } else if (mrLineId) {
      const matches: number[] = [];

      rows.forEach((row, index) => {
        if (
          index > 0 &&
          normKey(row?.[13]) === normKey(mrLineId)
        ) {
          matches.push(index);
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

      rows.forEach((row, index) => {
        if (
          index > 0 &&
          normKey(row?.[0]) === normKey(mrId)
        ) {
          matches.push(index);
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

    // Mapping MATERIAL_REQUESTS A:O.
    const existingMrId = safeStr(existing[0]);
    const kodeItem = safeStr(existing[12]);
    const existingLineId = safeStr(existing[13]);
    const spesifikasi = safeStr(existing[14]);

    if (!existingMrId) {
      return NextResponse.json(
        { error: "Baris MR tidak memiliki mr_id yang valid." },
        { status: 400 }
      );
    }

    // Pastikan semua identitas yang dikirim cocok dengan baris target.
    if (mrId && normKey(existingMrId) !== normKey(mrId)) {
      return NextResponse.json(
        { error: "MR ID tidak cocok dengan data baris." },
        { status: 409 }
      );
    }

    if (
      mrLineId &&
      normKey(existingLineId) !== normKey(mrLineId)
    ) {
      return NextResponse.json(
        { error: "MR Line ID tidak cocok dengan data baris." },
        { status: 409 }
      );
    }

    const currentStatus = normStatus(existing[7]);

    // Optimistic concurrency check.
    if (
      expectedStatus &&
      currentStatus !== expectedStatus
    ) {
      return NextResponse.json(
        {
          error: `Status MR sudah berubah menjadi ${currentStatus}. Silakan refresh data.`,
          currentStatus,
        },
        { status: 409 }
      );
    }

    // Approval hanya diperbolehkan dari antrean review.
    if (!REVIEW_STATUSES.has(currentStatus)) {
      return NextResponse.json(
        {
          error: `MR sudah berstatus ${currentStatus} dan tidak bisa diproses ulang.`,
          currentStatus,
        },
        { status: 409 }
      );
    }

    // Kolom J = tgl_dibutuhkan.
    const needByDate = safeStr(existing[9]);

    if (
      action === "APPROVED" &&
      !needByDate &&
      !(allowEmptyNeedBy && note.length >= 5)
    ) {
      return NextResponse.json(
        {
          error:
            "Tanggal dibutuhkan (Need-by Date) kosong. Isi tanggal atau aktifkan pengecualian beserta alasan minimal 5 karakter.",
        },
        { status: 400 }
      );
    }

    const nextStatus =
      action === "PENDING" ? "PENDING_REVIEW" : action;

    const stamp = formatStampWib();
    const oldCatatan = safeStr(existing[11]);

    const exceptionTag =
      action === "APPROVED" &&
      !needByDate &&
      allowEmptyNeedBy
        ? " | NEED_BY_EXCEPTION"
        : "";

    const auditEntry =
      `[${currentStatus}->${nextStatus} by ${actor} @ ${stamp} WIB` +
      `${exceptionTag}` +
      `${note ? `: ${note}` : ""}]`;

    const nextCatatan = oldCatatan
      ? `${oldCatatan} | ${auditEntry}`
      : auditEntry;

    // H = status, L = audit trail.
    // M = kode_item, N = mr_line_id, O = spesifikasi.
    // Kolom M, N, O tidak boleh ditimpa.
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
        ],
      },
    });

    return NextResponse.json({
      ok: true,
      mr_id: existingMrId,
      mr_line_id: existingLineId,
      kode_item: kodeItem,
      spesifikasi,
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
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal memperbarui status Material Request.",
      },
      { status: 500 }
    );
  }
}
