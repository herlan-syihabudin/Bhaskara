export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getSheets, SHEET_ID } from "@/lib/googleSheets";
import { canIssuePoFromVendor, roundRp } from "@/lib/purchasing/poPricing";

const PO_TAB = (process.env.GS_TAB_PO || "PO_REGISTER").trim();

function safeStr(v: unknown): string {
  return typeof v === "string" ? v.trim() : v == null ? "" : String(v).trim();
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
      return NextResponse.json({ error: "GS_SHEET_ID belum diatur." }, { status: 500 });
    }

    const body = await req.json().catch(() => null);
    const rows = Array.isArray(body?.rows) ? body.rows : [];
    if (rows.length === 0) {
      return NextResponse.json({ error: "Tidak ada baris CSV untuk diimport." }, { status: 400 });
    }

    const sheets = getSheets();
    const [vendorRes, poRes] = await Promise.all([
      sheets.spreadsheets.values.get({ spreadsheetId: SHEET_ID, range: "MASTER_VENDOR!A1:Q500" }),
      sheets.spreadsheets.values.get({ spreadsheetId: SHEET_ID, range: `${PO_TAB}!A1:Q2000` }),
    ]);

    const vendorStatusMap = new Map<string, string>();
    for (const r of (vendorRes.data.values ?? []).slice(1)) {
      const id = safeStr(r?.[0]).toUpperCase();
      if (id) vendorStatusMap.set(id, safeStr(r?.[15]) || "ACTIVE");
    }

    const existingPoSet = new Set(
      (poRes.data.values ?? [])
        .slice(1)
        .map((r) => safeStr(r?.[0]).toUpperCase())
        .filter(Boolean)
    );

    const toAppend: (string | number)[][] = [];
    const errors: string[] = [];
    let skipped = 0;

    rows.forEach((raw: Record<string, unknown>, idx: number) => {
      const lineNo = idx + 2;
      const no_po = safeStr(raw.no_po);
      const mr_id = safeStr(raw.mr_id);
      const project_id = safeStr(raw.project_id);
      const vendor_id = safeStr(raw.vendor_id);

      if (!no_po || !mr_id || !project_id || !vendor_id) {
        errors.push(`Baris ${lineNo}: no_po, mr_id, project_id, dan vendor_id wajib diisi.`);
        return;
      }
      if (existingPoSet.has(no_po.toUpperCase())) {
        skipped++;
        return;
      }

      const vStatus = vendorStatusMap.get(vendor_id.toUpperCase());
      if (!vStatus) {
        errors.push(`Baris ${lineNo}: vendor ${vendor_id} tidak ditemukan.`);
        return;
      }
      if (!canIssuePoFromVendor(vStatus)) {
        errors.push(`Baris ${lineNo}: vendor ${vendor_id} berstatus ${vStatus}.`);
        return;
      }

      const qty_po = toNum(raw.qty_po, 0);
      const harga_satuan = toNum(raw.harga_satuan, 0);
      const diskon = Math.max(0, roundRp(toNum(raw.diskon, 0)));
      const dpp = Math.max(0, roundRp(toNum(raw.dpp, qty_po * harga_satuan - diskon)));
      const ppn_11 = Math.max(0, roundRp(toNum(raw.ppn_11, 0)));
      const ongkir = Math.max(0, roundRp(toNum(raw.ongkir, 0)));
      const total_po = roundRp(toNum(raw.total_po, dpp + ppn_11 + ongkir));

      existingPoSet.add(no_po.toUpperCase());
      toAppend.push([
        no_po,
        safeStr(raw.pr_id),
        mr_id,
        project_id,
        vendor_id,
        safeStr(raw.kode_item),
        qty_po,
        harga_satuan,
        diskon,
        dpp,
        ppn_11,
        ongkir,
        total_po,
        safeStr(raw.tgl_kirim_est),
        safeStr(raw.status_po) || "SUBMITTED",
        safeStr(raw.file_url),
        new Date().toISOString(),
      ]);
    });

    if (toAppend.length > 0) {
      await sheets.spreadsheets.values.append({
        spreadsheetId: SHEET_ID,
        range: `${PO_TAB}!A:Q`,
        valueInputOption: "USER_ENTERED",
        insertDataOption: "INSERT_ROWS",
        requestBody: { values: toAppend },
      });
    }

    return NextResponse.json({
      ok: true,
      imported: toAppend.length,
      skipped,
      errors,
    });
  } catch (err) {
    console.error("PO IMPORT ERROR:", err);
    return NextResponse.json({ error: "Gagal mengimport CSV PO." }, { status: 500 });
  }
}
