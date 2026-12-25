export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";

const PO_TAB = (process.env.GS_TAB_PO || "PO_REGISTER").trim();

function safeStr(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

function toNum(v: unknown, fallback = 0): number {
  if (typeof v === "number") return Number.isFinite(v) ? v : fallback;
  const cleaned = safeStr(v).replace(/[^\d.-]/g, "");
  if (!cleaned) return fallback;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : fallback;
}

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

async function safeGetValues(
  sheets: ReturnType<typeof google.sheets>,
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

function buildDefaultPoNumber(projectId: string, seq: number): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const cleanProj = safeStr(projectId).replace(/^PRJ-/i, "") || "GEN";
  return `PO/${cleanProj}/BBM/${yyyy}${mm}-${String(seq).padStart(3, "0")}`;
}

function calcPoTotals(input: {
  qty_po: number;
  harga_satuan: number;
  diskon: number;
  ongkir: number;
  kena_ppn: boolean;
  ppn_11_override?: number | null;
}) {
  const qty = Math.max(0, input.qty_po);
  const harga = Math.max(0, input.harga_satuan);
  const gross = Math.round(qty * harga);
  const diskon = Math.max(0, Math.min(Math.round(input.diskon), gross));
  const dpp = Math.max(0, gross - diskon);
  const ppn_11 =
    typeof input.ppn_11_override === "number" && Number.isFinite(input.ppn_11_override)
      ? Math.max(0, Math.round(input.ppn_11_override))
      : input.kena_ppn
      ? Math.round(dpp * 0.11)
      : 0;
  const ongkir = Math.max(0, Math.round(input.ongkir));
  const total_po = dpp + ppn_11 + ongkir;

  return { diskon, dpp, ppn_11, ongkir, total_po };
}

export async function GET() {
  try {
    const sheetId = process.env.GS_SHEET_ID;
    if (!sheetId) {
      return NextResponse.json(
        { error: "Environment GS_SHEET_ID belum diatur." },
        { status: 500 }
      );
    }

    const sheets = getSheetsClient(false);
    const [mrRows, vendorRows, logRows, poRows] = await Promise.all([
      safeGetValues(sheets, sheetId, "MATERIAL_REQUESTS!A1:L500"),
      safeGetValues(sheets, sheetId, "MASTER_VENDOR!A1:Q500"),
      safeGetValues(sheets, sheetId, "LOGISTIK!A1:K500"),
      safeGetValues(sheets, sheetId, `${PO_TAB}!A1:Q1000`),
    ]);

    const vendors = vendorRows
      .slice(1)
      .map((r) => ({
        vendor_id: safeStr(r?.[0]).trim(),
        nama_vendor: safeStr(r?.[1]).trim(),
        kategori: safeStr(r?.[2]).trim(),
        top_hari: safeStr(r?.[14]).trim(),
        status: safeStr(r?.[15]).trim() || "ACTIVE",
      }))
      .filter((v) => v.vendor_id && v.nama_vendor);

    const logByMr = new Map<
      string,
      { rowNumber: number; log_id: string; no_po: string; vendor_id: string; status_terima: string }
    >();
    for (const [idx, r] of logRows.slice(1).entries()) {
      const mr_id = safeStr(r?.[1]).trim();
      if (mr_id && !logByMr.has(mr_id)) {
        logByMr.set(mr_id, {
          rowNumber: idx + 2,
          log_id: safeStr(r?.[0]).trim(),
          no_po: safeStr(r?.[3]).trim(),
          vendor_id: safeStr(r?.[5]).trim(),
          status_terima: safeStr(r?.[9]).trim(),
        });
      }
    }

    const poRegister = poRows
      .slice(1)
      .map((r, idx) => ({
        rowNumber: idx + 2,
        no_po: safeStr(r?.[0]).trim(),
        pr_id: safeStr(r?.[1]).trim(),
        mr_id: safeStr(r?.[2]).trim(),
        project_id: safeStr(r?.[3]).trim(),
        vendor_id: safeStr(r?.[4]).trim(),
        kode_item: safeStr(r?.[5]).trim(),
        qty_po: toNum(r?.[6], 0),
        harga_satuan: toNum(r?.[7], 0),
        diskon: toNum(r?.[8], 0),
        dpp: toNum(r?.[9], 0),
        ppn_11: toNum(r?.[10], 0),
        ongkir: toNum(r?.[11], 0),
        total_po: toNum(r?.[12], 0),
        tgl_kirim_est: safeStr(r?.[13]).trim(),
        status_po: safeStr(r?.[14]).trim() || "SUBMITTED",
        file_url: safeStr(r?.[15]).trim(),
        created_at: safeStr(r?.[16]).trim(),
      }))
      .filter((p) => p.no_po || p.mr_id);

    const poByMr = new Map<string, (typeof poRegister)[number]>();
    for (const p of poRegister) {
      if (p.mr_id && !poByMr.has(p.mr_id)) {
        poByMr.set(p.mr_id, p);
      }
    }

    const mrItems = mrRows
      .slice(1)
      .map((r, idx) => {
        const mr_id = safeStr(r?.[0]).trim();
        const linkedLog = logByMr.get(mr_id);
        const linkedPo = poByMr.get(mr_id);
        return {
          rowNumber: idx + 2,
          mr_id,
          tanggal: safeStr(r?.[1]).trim(),
          project_id: safeStr(r?.[2]).trim(),
          nama_item: safeStr(r?.[3]).trim(),
          qty: safeStr(r?.[4]).trim(),
          satuan: safeStr(r?.[5]).trim(),
          prioritas: safeStr(r?.[6]).trim(),
          status_mr: safeStr(r?.[7]).trim() || "PENDING",
          linked_no_po: linkedPo?.no_po || linkedLog?.no_po || "",
          linked_vendor_id: linkedPo?.vendor_id || linkedLog?.vendor_id || "",
          linked_log_id: linkedLog?.log_id || "",
          status_terima: linkedLog?.status_terima || "",
          status_po: linkedPo?.status_po || "",
        };
      })
      .filter((m) => m.mr_id || m.nama_item);

    return NextResponse.json({
      tab_po: PO_TAB,
      mrItems,
      vendors,
      poList: [...poRegister].reverse(),
    });
  } catch (err) {
    console.error("PO GET ERROR:", err);
    return NextResponse.json(
      { error: "Gagal memuat data PO." },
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
    const mr_id = safeStr(body?.mr_id).trim();
    const project_id = safeStr(body?.project_id).trim();
    const vendor_id = safeStr(body?.vendor_id).trim();
    const mrRowNumber = Number(body?.mrRowNumber);

    if (!mr_id || !project_id || !vendor_id) {
      return NextResponse.json(
        { error: "mr_id, project_id, dan vendor_id wajib diisi." },
        { status: 400 }
      );
    }

    const sheets = getSheetsClient(true);
    const [logRows, poRows] = await Promise.all([
      safeGetValues(sheets, sheetId, "LOGISTIK!A1:K1000"),
      safeGetValues(sheets, sheetId, `${PO_TAB}!A1:Q1000`),
    ]);

    const existingLogIds = logRows
      .slice(1)
      .map((r) => safeStr(r?.[0]).trim())
      .filter(Boolean);

    const existingPoCount = poRows
      .slice(1)
      .map((r) => safeStr(r?.[0]).trim())
      .filter(Boolean).length;

    const no_po =
      safeStr(body?.no_po).trim() ||
      buildDefaultPoNumber(project_id, existingPoCount + 1);

    const pr_id = safeStr(body?.pr_id).trim();
    const kode_item = safeStr(body?.kode_item).trim();
    const qty_po = toNum(body?.qty_po ?? body?.qty, 0);
    const harga_satuan = toNum(body?.harga_satuan, 0);
    const diskonInput = toNum(body?.diskon, 0);
    const ongkirInput = toNum(body?.ongkir, 0);
    const kena_ppn =
      body?.kena_ppn === undefined ? true : Boolean(body?.kena_ppn);
    const ppn_11_override =
      body?.ppn_11 === "" || body?.ppn_11 == null
        ? null
        : toNum(body?.ppn_11, 0);

    const totals = calcPoTotals({
      qty_po,
      harga_satuan,
      diskon: diskonInput,
      ongkir: ongkirInput,
      kena_ppn,
      ppn_11_override,
    });

    const tgl_kirim_est = safeStr(
      body?.tgl_kirim_est ?? body?.tgl_kirim
    ).trim();
    const status_po = safeStr(body?.status_po).trim() || "SUBMITTED";
    const file_url = safeStr(body?.file_url).trim();
    const created_at = new Date().toISOString();

    const poRowValues = [
      no_po,
      pr_id,
      mr_id,
      project_id,
      vendor_id,
      kode_item,
      qty_po,
      harga_satuan,
      totals.diskon,
      totals.dpp,
      totals.ppn_11,
      totals.ongkir,
      totals.total_po,
      tgl_kirim_est,
      status_po,
      file_url,
      created_at,
    ];

    // Update baris PO_REGISTER jika no_po sudah ada, selain itu append
    let matchedPoRow: number | null = null;
    poRows.slice(1).forEach((r, idx) => {
      if (safeStr(r?.[0]).trim() === no_po && matchedPoRow === null) {
        matchedPoRow = idx + 2;
      }
    });

    if (matchedPoRow !== null) {
      await sheets.spreadsheets.values.update({
        spreadsheetId: sheetId,
        range: `${PO_TAB}!A${matchedPoRow}:Q${matchedPoRow}`,
        valueInputOption: "USER_ENTERED",
        requestBody: { values: [poRowValues] },
      });
    } else {
      await sheets.spreadsheets.values.append({
        spreadsheetId: sheetId,
        range: `${PO_TAB}!A:Q`,
        valueInputOption: "USER_ENTERED",
        requestBody: { values: [poRowValues] },
      });
    }

    // Sync tracking ke LOGISTIK
    const status_terima =
      safeStr(body?.status_terima).trim() ||
      `PO Terbit (Tgl PO: ${created_at.slice(0, 10)}) - Belum Ada SJ/GR`;

    let matchedRowNumber: number | null = null;
    let matchedLogId = "";
    logRows.slice(1).forEach((r, idx) => {
      if (safeStr(r?.[1]).trim() === mr_id && matchedRowNumber === null) {
        matchedRowNumber = idx + 2;
        matchedLogId = safeStr(r?.[0]).trim();
      }
    });

    if (matchedRowNumber !== null) {
      await sheets.spreadsheets.values.update({
        spreadsheetId: sheetId,
        range: `LOGISTIK!C${matchedRowNumber}:K${matchedRowNumber}`,
        valueInputOption: "USER_ENTERED",
        requestBody: {
          values: [
            [
              project_id,
              no_po,
              safeStr(logRows[matchedRowNumber - 1]?.[4]).trim(),
              vendor_id,
              tgl_kirim_est,
              safeStr(logRows[matchedRowNumber - 1]?.[7]).trim(),
              safeStr(logRows[matchedRowNumber - 1]?.[8]).trim(),
              status_terima,
              file_url || safeStr(logRows[matchedRowNumber - 1]?.[10]).trim(),
            ],
          ],
        },
      });
    } else {
      matchedLogId = generateNextLogId(existingLogIds);
      await sheets.spreadsheets.values.append({
        spreadsheetId: sheetId,
        range: "LOGISTIK!A:K",
        valueInputOption: "USER_ENTERED",
        requestBody: {
          values: [
            [
              matchedLogId,
              mr_id,
              project_id,
              no_po,
              "",
              vendor_id,
              tgl_kirim_est,
              "",
              "",
              status_terima,
              file_url,
            ],
          ],
        },
      });
    }

    // Update status di MATERIAL_REQUESTS menjadi ORDERED jika rowNumber valid
    if (Number.isInteger(mrRowNumber) && mrRowNumber >= 2) {
      await sheets.spreadsheets.values.update({
        spreadsheetId: sheetId,
        range: `MATERIAL_REQUESTS!H${mrRowNumber}`,
        valueInputOption: "USER_ENTERED",
        requestBody: { values: [["ORDERED"]] },
      });
    }

    return NextResponse.json(
      {
        ok: true,
        tab_po: PO_TAB,
        no_po,
        log_id: matchedLogId,
        mr_id,
        vendor_id,
        totals,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("PO POST ERROR:", err);
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Gagal menerbitkan PO.",
      },
      { status: 500 }
    );
  }
}
