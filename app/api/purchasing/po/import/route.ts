export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getSheets, SHEET_ID } from "@/lib/googleSheets";
import { canIssuePoFromVendor, roundRp } from "@/lib/purchasing/poPricing";

const PO_TAB = (process.env.GS_TAB_PO || "PO_REGISTER").trim();
const PO_ITEMS_TAB = (process.env.GS_TAB_PO_ITEMS || "PO_ITEMS").trim();
const MR_TAB = (process.env.GS_TAB_MR || "MATERIAL_REQUESTS").trim();
const VENDOR_TAB = (process.env.GS_TAB_VENDOR || "MASTER_VENDOR").trim();

function safeStr(v: unknown): string {
  return typeof v === "string" ? v.trim() : v == null ? "" : String(v).trim();
}

function normKey(v: unknown): string {
  return safeStr(v).toUpperCase();
}

function toNum(v: unknown, fallback = 0): number {
  if (typeof v === "number") return Number.isFinite(v) ? v : fallback;
  const cleaned = safeStr(v).replace(/[^\d.-]/g, "");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : fallback;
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
    const rows = Array.isArray(body?.rows) ? body.rows : [];
    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Tidak ada baris CSV untuk diimport." },
        { status: 400 }
      );
    }

    const sheets = getSheets();
    const [vendorRes, poRes, mrRes] = await Promise.all([
      sheets.spreadsheets.values.get({
        spreadsheetId: SHEET_ID,
        range: `${VENDOR_TAB}!A1:Q500`,
      }),
      sheets.spreadsheets.values.get({
        spreadsheetId: SHEET_ID,
        range: `${PO_TAB}!A1:R2000`,
      }),
      sheets.spreadsheets.values.get({
        spreadsheetId: SHEET_ID,
        range: `${MR_TAB}!A1:O3000`,
      }),
    ]);

    const vendorStatusMap = new Map<string, string>();
    for (const r of (vendorRes.data.values ?? []).slice(1)) {
      const id = normKey(r?.[0]);
      if (id) vendorStatusMap.set(id, safeStr(r?.[15]) || "ACTIVE");
    }

    const existingPoSet = new Set(
      (poRes.data.values ?? [])
        .slice(1)
        .map((r) => normKey(r?.[0]))
        .filter(Boolean)
    );

    const mrLineMap = new Map<
      string,
      {
        mr_id: string;
        mr_line_id: string;
        project_id: string;
        nama_item: string;
        kode_item: string;
        spesifikasi: string;
        satuan: string;
        qty_mr: number;
        status: string;
      }
    >();

    for (const r of (mrRes.data.values ?? []).slice(1)) {
      const mr_id = safeStr(r?.[0]);
      const mr_line_id = safeStr(r?.[13]);
      if (!mr_id || !mr_line_id) continue;
      mrLineMap.set(`${normKey(mr_id)}::${normKey(mr_line_id)}`, {
        mr_id,
        mr_line_id,
        project_id: safeStr(r?.[2]),
        nama_item: safeStr(r?.[3]),
        qty_mr: Math.max(0, toNum(r?.[4], 0)),
        satuan: safeStr(r?.[5]),
        status: normKey(r?.[7]),
        kode_item: safeStr(r?.[12]),
        spesifikasi: safeStr(r?.[14]),
      });
    }

    const headerRows: (string | number)[][] = [];
    const itemRows: (string | number)[][] = [];
    const errors: string[] = [];
    let skipped = 0;
    const nowIso = new Date().toISOString();

    rows.forEach((raw: Record<string, unknown>, idx: number) => {
      const lineNo = idx + 2;
      const no_po = safeStr(raw.no_po);
      const mr_id = safeStr(raw.mr_id);
      const mr_line_id = safeStr(raw.mr_line_id);
      const project_id = safeStr(raw.project_id);
      const vendor_id = safeStr(raw.vendor_id);

      if (!no_po || !mr_id || !mr_line_id || !project_id || !vendor_id) {
        errors.push(
          `Baris ${lineNo}: no_po, mr_id, mr_line_id, project_id, dan vendor_id wajib diisi.`
        );
        return;
      }
      if (existingPoSet.has(normKey(no_po))) {
        skipped++;
        return;
      }

      const vStatus = vendorStatusMap.get(normKey(vendor_id));
      if (!vStatus) {
        errors.push(`Baris ${lineNo}: vendor ${vendor_id} tidak ditemukan.`);
        return;
      }
      if (!canIssuePoFromVendor(vStatus)) {
        errors.push(
          `Baris ${lineNo}: vendor ${vendor_id} berstatus ${vStatus}.`
        );
        return;
      }

      const mrLine = mrLineMap.get(`${normKey(mr_id)}::${normKey(mr_line_id)}`);
      if (!mrLine) {
        errors.push(
          `Baris ${lineNo}: relasi ${mr_id} / ${mr_line_id} tidak ditemukan di ${MR_TAB}.`
        );
        return;
      }
      if (normKey(mrLine.project_id) !== normKey(project_id)) {
        errors.push(
          `Baris ${lineNo}: project_id (${project_id}) tidak cocok dengan MR (${mrLine.project_id}).`
        );
        return;
      }
      if (!["APPROVED", "PARTIALLY_ORDERED", "ORDERED"].includes(mrLine.status)) {
        errors.push(
          `Baris ${lineNo}: status MR ${mrLine.status} belum layak dibuatkan PO.`
        );
        return;
      }

      const qty_po = toNum(raw.qty_po, 0);
      if (qty_po <= 0) {
        errors.push(`Baris ${lineNo}: qty_po harus lebih dari 0.`);
        return;
      }

      const harga_satuan = Math.max(0, toNum(raw.harga_satuan, 0));
      const diskon = Math.max(0, roundRp(toNum(raw.diskon, 0)));
      const dpp = Math.max(
        0,
        roundRp(toNum(raw.dpp, qty_po * harga_satuan - diskon))
      );
      const ppn_11 = Math.max(0, roundRp(toNum(raw.ppn_11, 0)));
      const ongkir = Math.max(0, roundRp(toNum(raw.ongkir, 0)));
      const total_po = roundRp(toNum(raw.total_po, dpp + ppn_11 + ongkir));
      const status_po = normKey(raw.status_po) || "DRAFT";
      const auditLog = `[IMPORT CSV ${status_po} @ ${nowIso.slice(0, 16)}]`;

      existingPoSet.add(normKey(no_po));
      headerRows.push([
        no_po,
        safeStr(raw.pr_id),
        mr_id,
        project_id,
        vendor_id,
        safeStr(raw.kode_item) || mrLine.kode_item,
        qty_po,
        harga_satuan,
        diskon,
        dpp,
        ppn_11,
        ongkir,
        total_po,
        safeStr(raw.tgl_kirim_est),
        status_po,
        safeStr(raw.file_url),
        nowIso,
        auditLog,
      ]);

      itemRows.push([
        no_po,
        1,
        mrLine.mr_id,
        safeStr(raw.kode_item) || mrLine.kode_item,
        safeStr(raw.nama_item) || mrLine.nama_item,
        safeStr(raw.spesifikasi) || mrLine.spesifikasi,
        safeStr(raw.satuan) || mrLine.satuan,
        mrLine.qty_mr,
        qty_po,
        harga_satuan,
        diskon,
        safeStr(raw.tax_mode) || "EXCLUDE_PPN",
        nowIso,
        mrLine.mr_line_id,
      ]);
    });

    if (headerRows.length === 0) {
      return NextResponse.json(
        {
          error:
            errors[0] ||
            "Tidak ada baris valid untuk diimport (pastikan kolom mr_line_id terisi).",
          imported: 0,
          skipped,
          errors,
        },
        { status: 400 }
      );
    }

    await sheets.spreadsheets.values.append({
      spreadsheetId: SHEET_ID,
      range: `${PO_ITEMS_TAB}!A:N`,
      valueInputOption: "USER_ENTERED",
      insertDataOption: "INSERT_ROWS",
      requestBody: { values: itemRows },
    });

    await sheets.spreadsheets.values.append({
      spreadsheetId: SHEET_ID,
      range: `${PO_TAB}!A:R`,
      valueInputOption: "USER_ENTERED",
      insertDataOption: "INSERT_ROWS",
      requestBody: { values: headerRows },
    });

    return NextResponse.json({
      ok: true,
      imported: headerRows.length,
      skipped,
      errors,
    });
  } catch (err) {
    console.error("PO IMPORT ERROR:", err);
    return NextResponse.json(
      { error: "Gagal mengimport CSV PO." },
      { status: 500 }
    );
  }
}
