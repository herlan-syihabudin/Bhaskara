export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getSheets, SHEET_ID } from "@/lib/googleSheets";
import { EFFECTIVE_PPN_RATE } from "@/lib/purchasing/itemMasterRules";
import {
  calculatePoTotals,
  canIssuePoFromVendor,
  roundRp,
  type TaxMode,
} from "@/lib/purchasing/poPricing";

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

async function safeGetValues(
  sheets: ReturnType<typeof getSheets>,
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

function buildDefaultPoNumber(
  projectId: string,
  existingPoNos: string[]
): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const yyyymm = `${yyyy}${mm}`;
  const cleanProj =
    safeStr(projectId).replace(/^PRJ-/i, "").trim() || "GEN";
  const prefix = `PO/${cleanProj}/BBM/${yyyymm}-`;

  let maxSeq = 0;
  for (const raw of existingPoNos) {
    const val = safeStr(raw).trim().toUpperCase();
    if (!val.startsWith(prefix.toUpperCase())) continue;
    const n = Number(val.slice(prefix.length));
    if (Number.isInteger(n) && n > maxSeq) maxSeq = n;
  }

  return `${prefix}${String(maxSeq + 1).padStart(3, "0")}`;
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

export async function GET() {
  try {
    if (!SHEET_ID) {
      return NextResponse.json(
        { error: "Environment GS_SHEET_ID belum diatur." },
        { status: 500 }
      );
    }

    const sheets = getSheets();
    const [mrRows, vendorRows, logRows, poRows] = await Promise.all([
      safeGetValues(sheets, SHEET_ID, "MATERIAL_REQUESTS!A1:L500"),
      safeGetValues(sheets, SHEET_ID, "MASTER_VENDOR!A1:Q500"),
      safeGetValues(sheets, SHEET_ID, "LOGISTIK!A1:K500"),
      safeGetValues(sheets, SHEET_ID, `${PO_TAB}!A1:Q1000`),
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
      {
        rowNumber: number;
        log_id: string;
        no_po: string;
        vendor_id: string;
        status_terima: string;
      }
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
        status_terima: logByMr.get(safeStr(r?.[2]).trim())?.status_terima || "",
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
          linked_vendor_id:
            linkedPo?.vendor_id || linkedLog?.vendor_id || "",
          linked_log_id: linkedLog?.log_id || "",
          status_terima: linkedLog?.status_terima || "",
          status_po: linkedPo?.status_po || "",
        };
      })
      .filter((m) => m.mr_id || m.nama_item);

    const approvedReadyMrCount = mrItems.filter(
      (m) =>
        m.status_mr.trim().toUpperCase() === "APPROVED" && !m.linked_no_po
    ).length;

    const summary = {
      mr_ready_po: approvedReadyMrCount,
      po_in_process: poRegister.filter((p) =>
        [
          "DRAFT",
          "PENDING_APPROVAL",
          "SUBMITTED",
          "APPROVED",
          "ISSUED",
          "ACKNOWLEDGED",
          "PARTIALLY_RECEIVED",
        ].includes(p.status_po.toUpperCase())
      ).length,
      total_po_value: poRegister.reduce(
        (acc, p) => acc + (p.total_po || 0),
        0
      ),
      po_draft: poRegister.filter(
  (p) => p.status_po.toUpperCase() === "DRAFT"
).length,
      po_pending_approval: poRegister.filter((p) =>
        ["PENDING_APPROVAL", "SUBMITTED"].includes(p.status_po.toUpperCase())
      ).length,
      po_not_fully_received: poRegister.filter(
        (p) =>
          !["RECEIVED", "CLOSED", "REJECTED", "CANCELLED"].includes(
            p.status_po.toUpperCase()
          )
      ).length,
      active_vendors: vendors.filter((v) =>
        canIssuePoFromVendor(v.status)
      ).length,
    };

    return NextResponse.json({
      tab_po: PO_TAB,
      summary,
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
    if (!SHEET_ID) {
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

    const sheets = getSheets();

    // Gate: MR harus APPROVED atau ORDERED sebelum diterbitkan PO
    if (Number.isInteger(mrRowNumber) && mrRowNumber >= 2) {
      const mrCheckRows = await safeGetValues(
        sheets,
        SHEET_ID,
        `MATERIAL_REQUESTS!H${mrRowNumber}:H${mrRowNumber}`
      );
      const mrStatusNow = safeStr(mrCheckRows?.[0]?.[0])
        .trim()
        .toUpperCase();
      if (mrStatusNow !== "APPROVED" && mrStatusNow !== "ORDERED") {
        return NextResponse.json(
          {
            error: `MR masih berstatus ${
              mrStatusNow || "PENDING_REVIEW"
            }. Approve MR terlebih dahulu sebelum menerbitkan PO.`,
          },
          { status: 400 }
        );
      }
    }

    const [vendorRows, logRows, poRows] = await Promise.all([
      safeGetValues(sheets, SHEET_ID, "MASTER_VENDOR!A1:Q500"),
      safeGetValues(sheets, SHEET_ID, "LOGISTIK!A1:K1000"),
      safeGetValues(sheets, SHEET_ID, `${PO_TAB}!A1:Q1000`),
    ]);

    const vendorRow = vendorRows
      .slice(1)
      .find(
        (r) =>
          safeStr(r?.[0]).trim().toUpperCase() === vendor_id.toUpperCase()
      );

    if (!vendorRow) {
      return NextResponse.json(
        { error: `Vendor ${vendor_id} tidak ditemukan di MASTER_VENDOR.` },
        { status: 400 }
      );
    }

    const vendorStatus = safeStr(vendorRow?.[15]).trim() || "ACTIVE";
    if (!canIssuePoFromVendor(vendorStatus)) {
      return NextResponse.json(
        {
          error: `Vendor ${vendor_id} berstatus ${vendorStatus} dan belum diizinkan menerbitkan PO.`,
        },
        { status: 400 }
      );
    }

    const existingLogIds = logRows
      .slice(1)
      .map((r) => safeStr(r?.[0]).trim())
      .filter(Boolean);

    const existingPoNos = poRows
      .slice(1)
      .map((r) => safeStr(r?.[0]).trim())
      .filter(Boolean);

    const no_po =
      safeStr(body?.no_po).trim() ||
      buildDefaultPoNumber(project_id, existingPoNos);

    const pr_id = safeStr(body?.pr_id).trim();
    const kode_item = safeStr(body?.kode_item).trim();
    const nama_item =
      safeStr(body?.nama_item).trim() || kode_item || mr_id;
    const qty_po = toNum(body?.qty_po ?? body?.qty, 0);
    const harga_satuan = toNum(body?.harga_satuan, 0);
    const diskon_rp_input = Math.max(0, roundRp(toNum(body?.diskon, 0)));
    const ongkir_input = Math.max(0, roundRp(toNum(body?.ongkir, 0)));

    const kena_ppn =
      body?.kena_ppn === undefined ? true : Boolean(body?.kena_ppn);
    const taxModeInput = safeStr(body?.tax_mode)
      .trim()
      .toUpperCase() as TaxMode;
    const tax_mode: TaxMode =
      taxModeInput === "INCLUDE_PPN" || taxModeInput === "NON_PKP"
        ? taxModeInput
        : kena_ppn
        ? "EXCLUDE_PPN"
        : "NON_PKP";

    const gross = Math.max(0, roundRp(qty_po * harga_satuan));
    const diskon_persen =
      gross > 0 ? Math.min(100, (diskon_rp_input / gross) * 100) : 0;

    const totalsCalc = calculatePoTotals(
      [
        {
          mr_id,
          item_code: kode_item,
          nama_item,
          qty: qty_po,
          harga_satuan,
          diskon_persen,
          tax_mode,
          ppn_rate: EFFECTIVE_PPN_RATE,
        },
      ],
      ongkir_input
    );

    const ppn_final =
      body?.ppn_11 === "" || body?.ppn_11 == null
        ? totalsCalc.ppn
        : Math.max(0, roundRp(toNum(body.ppn_11, totalsCalc.ppn)));

    const total_po_final = roundRp(
      totalsCalc.dpp + ppn_final + totalsCalc.ongkir
    );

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
      totalsCalc.total_diskon,
      totalsCalc.dpp,
      ppn_final,
      totalsCalc.ongkir,
      total_po_final,
      tgl_kirim_est,
      status_po,
      file_url,
      created_at,
    ];

    let matchedPoRow: number | null = null;
    poRows.slice(1).forEach((r, idx) => {
      if (safeStr(r?.[0]).trim() === no_po && matchedPoRow === null) {
        matchedPoRow = idx + 2;
      }
    });

    if (matchedPoRow !== null) {
      await sheets.spreadsheets.values.update({
        spreadsheetId: SHEET_ID,
        range: `${PO_TAB}!A${matchedPoRow}:Q${matchedPoRow}`,
        valueInputOption: "USER_ENTERED",
        requestBody: { values: [poRowValues] },
      });
    } else {
      await sheets.spreadsheets.values.append({
        spreadsheetId: SHEET_ID,
        range: `${PO_TAB}!A:Q`,
        valueInputOption: "USER_ENTERED",
        requestBody: { values: [poRowValues] },
      });
    }

    // Sync tracking ke LOGISTIK (pertahankan status_terima jika sudah PARTIAL/RECEIVED/DONE)
    let matchedRowNumber: number | null = null;
    let matchedLogId = "";
    logRows.slice(1).forEach((r, idx) => {
      if (safeStr(r?.[1]).trim() === mr_id && matchedRowNumber === null) {
        matchedRowNumber = idx + 2;
        matchedLogId = safeStr(r?.[0]).trim();
      }
    });

    const defaultStatusTerima = `PO Terbit (Tgl PO: ${created_at.slice(
      0,
      10
    )}) - Belum Ada SJ/GR`;

    if (matchedRowNumber !== null) {
      const existingLog = logRows[matchedRowNumber - 1] ?? [];
      const existingStatusTerima = safeStr(existingLog[9]).trim();
      const status_terima =
        safeStr(body?.status_terima).trim() ||
        (isFinalOrReceivingStatus(existingStatusTerima)
          ? existingStatusTerima
          : defaultStatusTerima);

      await sheets.spreadsheets.values.update({
        spreadsheetId: SHEET_ID,
        range: `LOGISTIK!C${matchedRowNumber}:K${matchedRowNumber}`,
        valueInputOption: "USER_ENTERED",
        requestBody: {
          values: [
            [
              project_id,
              no_po,
              safeStr(existingLog[4]).trim(),
              vendor_id,
              tgl_kirim_est,
              safeStr(existingLog[7]).trim(),
              safeStr(existingLog[8]).trim(),
              status_terima,
              file_url || safeStr(existingLog[10]).trim(),
            ],
          ],
        },
      });
    } else {
      matchedLogId = generateNextLogId(existingLogIds);
      const status_terima =
        safeStr(body?.status_terima).trim() || defaultStatusTerima;

      await sheets.spreadsheets.values.append({
        spreadsheetId: SHEET_ID,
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

    if (Number.isInteger(mrRowNumber) && mrRowNumber >= 2) {
      await sheets.spreadsheets.values.update({
        spreadsheetId: SHEET_ID,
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
        totals: {
          diskon: totalsCalc.total_diskon,
          dpp: totalsCalc.dpp,
          ppn_11: ppn_final,
          ongkir: totalsCalc.ongkir,
          total_po: total_po_final,
        },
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
