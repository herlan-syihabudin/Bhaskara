export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";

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

export async function GET(req: NextRequest) {
  try {
    const sheetId = process.env.GS_SHEET_ID;
    if (!sheetId) {
      return NextResponse.json(
        { error: "Environment GS_SHEET_ID belum diatur." },
        { status: 500 }
      );
    }

    const projectIdFilter = (
      req.nextUrl.searchParams.get("project_id") ?? ""
    )
      .trim()
      .toLowerCase();

    const sheets = getSheetsClient(false);
    const batch = await sheets.spreadsheets.values.batchGet({
      spreadsheetId: sheetId,
      ranges: [
        "LOGISTIK!A1:K500",
        "MATERIAL_REQUESTS!A1:L500",
        "MASTER_VENDOR!A1:Q500",
      ],
    });

    const valueRanges = batch.data.valueRanges ?? [];
    const logRows = valueRanges[0]?.values ?? [];
    const mrRows = valueRanges[1]?.values ?? [];
    const vendorRows = valueRanges[2]?.values ?? [];

    const mrMap = new Map<string, { nama_item: string; qty: string; satuan: string }>();
    for (const r of mrRows.slice(1)) {
      const mrId = String(r[0] ?? "").trim();
      if (!mrId) continue;
      mrMap.set(mrId, {
        nama_item: String(r[3] ?? "").trim(),
        qty: String(r[4] ?? "").trim(),
        satuan: String(r[5] ?? "").trim(),
      });
    }

    const vendorMap = new Map<string, string>();
    for (const r of vendorRows.slice(1)) {
      const vId = String(r[0] ?? "").trim();
      if (!vId) continue;
      vendorMap.set(vId, String(r[1] ?? "").trim());
    }

    const items = logRows
      .slice(1)
      .map((r, idx) => {
        const rowNumber = idx + 2;
        const log_id = String(r[0] ?? "").trim();
        const mr_id = String(r[1] ?? "").trim();
        const project_id = String(r[2] ?? "").trim();
        const no_po = String(r[3] ?? "").trim();
        const no_sj = String(r[4] ?? "").trim();
        const vendor_id = String(r[5] ?? "").trim();
        const tgl_kirim = String(r[6] ?? "").trim();
        const tgl_terima = String(r[7] ?? "").trim();
        const qty_terima = String(r[8] ?? "").trim();
        const status_terima = String(r[9] ?? "").trim();
        const file_url = String(r[10] ?? "").trim();

        const mrInfo = mrMap.get(mr_id);
        return {
          rowNumber,
          log_id,
          mr_id,
          project_id,
          no_po,
          no_sj,
          vendor_id,
          tgl_kirim,
          tgl_terima,
          qty_terima,
          status_terima,
          file_url,
          nama_item: mrInfo?.nama_item ?? "",
          qty_mr: mrInfo?.qty ?? "",
          satuan: mrInfo?.satuan ?? "",
          nama_vendor: vendorMap.get(vendor_id) ?? "",
        };
      })
      .filter((item) => {
        if (!item.log_id && !item.mr_id) return false;
        if (!projectIdFilter) return true;
        return item.project_id.toLowerCase() === projectIdFilter;
      });

    return NextResponse.json({ items });
  } catch (err) {
    console.error("LOGISTIK GET ERROR:", err);
    return NextResponse.json(
      { error: "Gagal mengambil data LOGISTIK." },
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
    const rowNumber = Number(body?.rowNumber);
    if (!Number.isInteger(rowNumber) || rowNumber < 2) {
      return NextResponse.json(
        { error: "rowNumber tidak valid." },
        { status: 400 }
      );
    }

    const no_sj = String(body?.no_sj ?? "").trim();
    const tgl_terima =
      String(body?.tgl_terima ?? "").trim() ||
      new Date().toISOString().slice(0, 10);
    const qty_terima =
      body?.qty_terima === "" || body?.qty_terima == null
        ? ""
        : Number(body.qty_terima);
    const status_terima =
      String(body?.status_terima ?? "").trim() || "Diterima (GR)";

    const sheets = getSheetsClient(true);
    // Kolom LOGISTIK: E=no_sj, H=tgl_terima, I=qty_terima, J=status_terima
    await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId: sheetId,
      requestBody: {
        valueInputOption: "USER_ENTERED",
        data: [
          { range: `LOGISTIK!E${rowNumber}`, values: [[no_sj]] },
          {
            range: `LOGISTIK!H${rowNumber}:J${rowNumber}`,
            values: [[tgl_terima, qty_terima, status_terima]],
          },
        ],
      },
    });

    return NextResponse.json({ ok: true, rowNumber, status_terima });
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
