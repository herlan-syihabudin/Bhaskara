export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getSheets, SHEET_ID } from "@/lib/googleSheets";

const TAB_MR = (process.env.GS_TAB_MR || "MATERIAL_REQUESTS").trim();
const TAB_PO = (process.env.GS_TAB_PO || "PO_REGISTER").trim();
const TAB_LOG = (process.env.GS_TAB_LOGISTIK || "LOGISTIK").trim();
const TAB_INV = (process.env.GS_TAB_INVOICE || "INVOICE_VERIFY").trim();
const TAB_VENDOR = (process.env.GS_TAB_VENDOR || "MASTER_VENDOR").trim();
const TAB_PROJECT = (process.env.GS_TAB_PROJECT || "MASTER_PROJECT").trim();

// Fallback opsional kalau tab MASTER_PROJECT belum ada / belum lengkap
const PROJECT_LABELS: Record<string, string> = {
  "PRJ-DCI": "Proyek DCI",
};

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

function normPo(v: unknown): string {
  return safeStr(v).trim().toUpperCase().replace(/\s+/g, "");
}

function normKey(v: unknown): string {
  return safeStr(v).trim().toUpperCase();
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

function isDoneStatus(status: string): boolean {
  const s = status.trim().toUpperCase();
  return s === "DONE" || s === "SELESAI" || s === "CLOSED" || s === "RECEIVED";
}

function isReceivedGr(status: string): boolean {
  const s = status.trim().toUpperCase();
  return s.includes("RECEIVED") || s.includes("DITERIMA") || s === "DONE";
}

export async function GET(req: NextRequest) {
  try {
    if (!SHEET_ID) {
      return NextResponse.json(
        { error: "GS_SHEET_ID belum diatur." },
        { status: 500 }
      );
    }

    const { searchParams } = new URL(req.url);
    const projectFilter = normKey(searchParams.get("projectId") || "");
    const q = safeStr(searchParams.get("q")).trim().toLowerCase();

    const sheets = getSheets();
    const [mrRows, poRows, logRows, vendorRows, invRows, projectRows] =
      await Promise.all([
        safeGetValues(sheets, SHEET_ID, `${TAB_MR}!A1:P1000`),
        safeGetValues(sheets, SHEET_ID, `${TAB_PO}!A1:Q1000`),
        safeGetValues(sheets, SHEET_ID, `${TAB_LOG}!A1:K1000`),
        safeGetValues(sheets, SHEET_ID, `${TAB_VENDOR}!A1:Q500`),
        safeGetValues(sheets, SHEET_ID, `${TAB_INV}!A1:P1000`),
        safeGetValues(sheets, SHEET_ID, `${TAB_PROJECT}!A1:E500`),
      ]);

    // 0. Project name lookup (MASTER_PROJECT + fallback)
    const projectNameMap = new Map<string, string>();
    for (const r of projectRows.slice(1)) {
      const id = normKey(r?.[0]);
      const name = safeStr(r?.[1]).trim();
      if (id && name) projectNameMap.set(id, name);
    }

    const resolveProjectName = (projectId: string): string => {
      const key = normKey(projectId);
      return projectNameMap.get(key) || PROJECT_LABELS[key] || "";
    };

    // 1. Vendor lookup + status guard
    const vendorMap = new Map<string, { name: string; status: string }>();
    for (const r of vendorRows.slice(1)) {
      const id = safeStr(r?.[0]).trim();
      if (!id) continue;
      vendorMap.set(normKey(id), {
        name: safeStr(r?.[1]).trim() || id,
        status: safeStr(r?.[10] || r?.[8] || "ACTIVE").trim() || "ACTIVE",
      });
    }

    // 2. Logistik / GR lookup (by PO & by MR)
    const logByPo = new Map<
      string,
      { no_sj: string; qty_terima: number; status_terima: string; tgl_terima: string }
    >();
    const logByMr = new Map<
      string,
      { no_sj: string; qty_terima: number; status_terima: string; tgl_terima: string }
    >();

    for (const r of logRows.slice(1)) {
      const entry = {
        no_sj: safeStr(r?.[4]).trim(),
        qty_terima: toNum(r?.[8], 0),
        status_terima: safeStr(r?.[9]).trim() || "Belum ada GR",
        tgl_terima: safeStr(r?.[5]).trim(),
      };
      const poKey = normPo(r?.[3]);
      const mrKey = normKey(r?.[1]);
      if (poKey && !logByPo.has(poKey)) logByPo.set(poKey, entry);
      if (mrKey && !logByMr.has(mrKey)) logByMr.set(mrKey, entry);
    }

    // 3. MR rows + project summary (kompatibel penuh dengan ProcurementTable)
    const mrList = mrRows
      .slice(1)
      .map((r, idx) => {
        const mr_id = safeStr(r?.[0]).trim();
        const tanggal = safeStr(r?.[1]).trim();
        const project_id = safeStr(r?.[2]).trim();
        const nama_item = safeStr(r?.[3]).trim();
        const qty = toNum(r?.[4], 0);
        const satuan = safeStr(r?.[5]).trim();
        const prioritas = safeStr(r?.[6]).trim();
        const status = safeStr(r?.[7]).trim() || "PENDING";
        const requester = safeStr(r?.[8]).trim();
        const tgl_dibutuhkan = safeStr(r?.[9]).trim();
        const file_url = safeStr(r?.[10]).trim();
        const catatan = safeStr(r?.[11]).trim();

        return {
          rowNumber: idx + 2,
          mr_id,
          tanggal,
          project_id,
          project_name: resolveProjectName(project_id),
          nama_item,
          qty,
          satuan,
          prioritas,
          status,
          requester,
          tgl_dibutuhkan,
          file_url,
          catatan,
        };
      })
      .filter((m) => m.mr_id || m.project_id);

    const mrProjectMap = new Map<
      string,
      {
        project_id: string;
        project_name: string;
        proyek: string;
        jumlahMR: number;
        jumlahItem: number;
        pendingMR: number;
        status: string;
      }
    >();
    for (const m of mrList) {
      const key = m.project_id || "UNKNOWN";
      const cur = mrProjectMap.get(key) ?? {
        project_id: key,
        project_name: resolveProjectName(key),
        proyek: key,
        jumlahMR: 0,
        jumlahItem: 0,
        pendingMR: 0,
        status: "DONE",
      };
      cur.jumlahMR += 1;
      cur.jumlahItem += m.qty || 1;
      const st = m.status.toUpperCase();
      if (st !== "APPROVED" && st !== "RECEIVED" && st !== "DONE") {
        cur.pendingMR += 1;
      }
      if (!isDoneStatus(st)) cur.status = "OPEN";
      mrProjectMap.set(key, cur);
    }

    // 4. PO rows joined with Vendor & GR
    const poListAll = poRows
      .slice(1)
      .map((r, idx) => {
        const no_po = safeStr(r?.[0]).trim();
        const mr_id = safeStr(r?.[2]).trim();
        const project_id = safeStr(r?.[3]).trim();
        const vendor_id = safeStr(r?.[4]).trim();
        const vendorMeta = vendorMap.get(normKey(vendor_id));
        const logInfo = logByPo.get(normPo(no_po)) ?? logByMr.get(normKey(mr_id));
        const qty_po = toNum(r?.[6], 0);
        const total_po = toNum(r?.[12], 0);
        const status_terima = logInfo?.status_terima || "Belum ada GR";
        const qty_terima = logInfo?.qty_terima || 0;

        return {
          rowNumber: idx + 2,
          no_po,
          mr_id,
          project_id,
          project_name: resolveProjectName(project_id),
          vendor_id,
          vendor_name: vendorMeta?.name || vendor_id || "Unknown Vendor",
          vendor_status: vendorMeta?.status || "ACTIVE",
          qty_po,
          total_po,
          status_po: safeStr(r?.[14]).trim() || "SUBMITTED",
          no_sj: logInfo?.no_sj || "",
          tgl_terima: logInfo?.tgl_terima || "",
          qty_terima,
          status_terima,
          is_anomaly_zero: total_po <= 0,
        };
      })
      .filter((p) => p.no_po);

    const poMap = new Map(poListAll.map((p) => [normPo(p.no_po), p]));

    // 5. Invoice rows joined with PO & GR
    const invoicesAll = invRows
      .slice(1)
      .map((r, idx) => {
        const no_po = safeStr(r?.[4]).trim();
        const po = poMap.get(normPo(no_po));
        const vendor_id = safeStr(r?.[7]).trim() || po?.vendor_id || "";
        const vendorMeta = vendorMap.get(normKey(vendor_id));
        const nilai_invoice = toNum(r?.[8], 0);
        const total_po = po?.total_po ?? 0;
        const status_3way = safeStr(r?.[10]).trim() || "PENDING_GR";
        const status_ap = safeStr(r?.[13]).trim() || "PENDING_AP";
        const project_id = safeStr(r?.[6]).trim() || po?.project_id || "";

        return {
          rowNumber: idx + 2,
          invoice_id: safeStr(r?.[0]).trim(),
          no_invoice: safeStr(r?.[1]).trim(),
          tgl_invoice: safeStr(r?.[2]).trim(),
          jatuh_tempo: safeStr(r?.[3]).trim(),
          no_po,
          mr_id: safeStr(r?.[5]).trim() || po?.mr_id || "",
          project_id,
          project_name: resolveProjectName(project_id),
          vendor_id,
          vendor_name: vendorMeta?.name || vendor_id || "Unknown Vendor",
          nilai_invoice,
          total_po,
          selisih_rp: Math.round(nilai_invoice - total_po),
          status_terima: po?.status_terima || "Belum ada GR",
          no_faktur_pajak: safeStr(r?.[9]).trim(),
          status_3way,
          catatan_selisih: safeStr(r?.[11]).trim(),
          status_ap,
        };
      })
      .filter((i) => i.invoice_id || i.no_invoice || i.no_po);

    // Filter proyek & search
    const matchFilter = (projectId: string, haystacks: string[]) => {
      if (projectFilter && projectFilter !== "ALL" && normKey(projectId) !== projectFilter) {
        return false;
      }
      if (!q) return true;
      return haystacks.some((s) => s.toLowerCase().includes(q));
    };

    const poList = poListAll.filter((p) =>
      matchFilter(p.project_id, [p.no_po, p.mr_id, p.vendor_name, p.project_id, p.project_name])
    );
    const invoices = invoicesAll
      .filter((i) =>
        matchFilter(i.project_id, [i.no_invoice, i.no_po, i.vendor_name, i.project_id, i.project_name])
      )
      .reverse();
    const mrSummary = Array.from(mrProjectMap.values()).filter((m) =>
      matchFilter(m.project_id, [m.project_id, m.project_name])
    );

    // KPI & Pipeline
    const totalPoSpend = poList.reduce((sum, p) => sum + p.total_po, 0);
    const openGrCount = poList.filter((p) => !isReceivedGr(p.status_terima)).length;
    const anomalyPo = poList.filter((p) => p.is_anomaly_zero);
    const mismatchInvoices = invoices.filter(
      (i) => normKey(i.status_3way) === "MISMATCH"
    );
    const readyApInvoices = invoices.filter(
      (i) => normKey(i.status_3way) === "READY_AP"
    );
    const matchedOrReadyCount = invoices.filter((i) => {
      const st = normKey(i.status_3way);
      return st === "MATCHED" || st === "READY_AP";
    }).length;
    const matchRate =
      invoices.length > 0 ? Math.round((matchedOrReadyCount / invoices.length) * 100) : 0;

    const pendingMrCount = mrList.filter((m) => {
      if (projectFilter && projectFilter !== "ALL" && normKey(m.project_id) !== projectFilter) {
        return false;
      }
      const st = normKey(m.status);
      return st !== "APPROVED" && st !== "RECEIVED" && st !== "DONE";
    }).length;

    // Vendor performance aggregation
    const vendorPerfMap = new Map<
      string,
      { vendor_id: string; vendor_name: string; po_count: number; spend: number; mismatch_count: number }
    >();
    for (const p of poList) {
      const key = normKey(p.vendor_id || p.vendor_name);
      const cur = vendorPerfMap.get(key) ?? {
        vendor_id: p.vendor_id,
        vendor_name: p.vendor_name,
        po_count: 0,
        spend: 0,
        mismatch_count: 0,
      };
      cur.po_count += 1;
      cur.spend += p.total_po;
      vendorPerfMap.set(key, cur);
    }
    for (const i of invoices) {
      if (normKey(i.status_3way) === "MISMATCH") {
        const key = normKey(i.vendor_id || i.vendor_name);
        const cur = vendorPerfMap.get(key);
        if (cur) cur.mismatch_count += 1;
      }
    }

    const topVendors = Array.from(vendorPerfMap.values())
      .sort((a, b) => b.spend - a.spend)
      .slice(0, 6);

    const projects = Array.from(
      new Set(
        [
          ...mrList.map((m) => m.project_id),
          ...poListAll.map((p) => p.project_id),
          ...invoicesAll.map((i) => i.project_id),
        ].filter(Boolean)
      )
    ).sort();

    return NextResponse.json({
      generatedAt: new Date().toISOString(),
      projects,
      kpis: {
        totalMr: mrList.length,
        pendingMr: pendingMrCount,
        totalPo: poList.length,
        totalPoSpend,
        openGr: openGrCount,
        invoiceCount: invoices.length,
        matchedCount: invoices.filter((i) => normKey(i.status_3way) === "MATCHED").length,
        mismatchCount: mismatchInvoices.length,
        readyApCount: readyApInvoices.length,
        matchRate,
        exceptionCount: anomalyPo.length + mismatchInvoices.length,
      },
      pipeline: {
        mr: { count: mrList.length, pending: pendingMrCount },
        po: { count: poList.length, spend: totalPoSpend },
        gr: { done: poList.length - openGrCount, total: poList.length },
        invoice: { total: invoices.length, mismatch: mismatchInvoices.length },
        ap: { ready: readyApInvoices.length },
      },
      exceptions: {
        anomalyPo,
        mismatchInvoices,
      },
      topVendors,
      mrSummary,
      poList,
      invoices,
    });
  } catch (err) {
    console.error("PURCHASING OVERVIEW GET ERROR:", err);
    return NextResponse.json(
      { error: "Gagal memuat ringkasan Procurement Overview." },
      { status: 500 }
    );
  }
}
