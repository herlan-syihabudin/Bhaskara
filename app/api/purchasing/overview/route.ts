export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getSheets, SHEET_ID } from "@/lib/googleSheets";

const TAB_MR = (process.env.GS_TAB_MR || "MATERIAL_REQUESTS").trim();
const TAB_PO = (process.env.GS_TAB_PO || "PO_REGISTER").trim();
const TAB_PO_ITEMS = (process.env.GS_TAB_PO_ITEMS || "PO_ITEMS").trim();
const TAB_LOG = (process.env.GS_TAB_LOGISTIK || "LOGISTIK").trim();
const TAB_GR_ITEMS = (process.env.GS_TAB_GR_ITEMS || "GR_ITEMS").trim();
const TAB_INV = (process.env.GS_TAB_INVOICE || "INVOICE_VERIFY").trim();
const TAB_VENDOR = (process.env.GS_TAB_VENDOR || "MASTER_VENDOR").trim();
const TAB_PROJECT = (process.env.GS_TAB_PROJECT || "MASTER_PROJECT").trim();

const PROJECT_LABELS: Record<string, string> = {
  "PRJ-DCI": "Proyek DCI",
};

const COMMITMENT_PO_STATUSES = new Set([
  "ISSUED",
  "ACKNOWLEDGED",
  "PARTIALLY_RECEIVED",
]);

const APPROVAL_QUEUE_STATUSES = new Set([
  "SUBMITTED",
  "PENDING_APPROVAL",
  "WAITING_APPROVAL",
  "APPROVAL_PENDING",
]);

const TERMINAL_MR_STATUSES = new Set([
  "APPROVED",
  "ORDERED",
  "RECEIVED",
  "DONE",
  "SELESAI",
  "CLOSED",
  "REJECTED",
  "CANCELLED",
]);

type SourceStatus = "CONNECTED" | "SOURCE_UNAVAILABLE";

function safeStr(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

function toNum(v: unknown, fallback = 0): number {
  if (typeof v === "number") return Number.isFinite(v) ? v : fallback;
  let s = safeStr(v).trim().replace(/[^\d.,-]/g, "");
  if (!s) return fallback;

  const hasComma = s.includes(",");
  const hasDot = s.includes(".");

  if (hasComma && hasDot) {
    if (s.lastIndexOf(",") > s.lastIndexOf(".")) {
      s = s.replace(/\./g, "").replace(",", ".");
    } else {
      s = s.replace(/,/g, "");
    }
  } else if (hasComma) {
    if (/,\d{1,2}$/.test(s)) s = s.replace(",", ".");
    else s = s.replace(/,/g, "");
  } else if (hasDot) {
    if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
  }

  const n = Number(s);
  return Number.isFinite(n) ? n : fallback;
}

function normPo(v: unknown): string {
  return safeStr(v).trim().toUpperCase().replace(/\s+/g, "");
}

function normKey(v: unknown): string {
  return safeStr(v).trim().toUpperCase();
}

async function readSheetWithHealth(
  sheets: ReturnType<typeof getSheets>,
  spreadsheetId: string,
  range: string
): Promise<{ rows: unknown[][]; status: SourceStatus; error?: string }> {
  try {
    const res = await sheets.spreadsheets.values.get({ spreadsheetId, range });
    return { rows: res.data.values ?? [], status: "CONNECTED" };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error(`GOOGLE SHEETS READ ERROR [${range}]:`, error);
    return { rows: [], status: "SOURCE_UNAVAILABLE", error: msg };
  }
}

function isFullReceivedStatusText(status: string): boolean {
  const s = normKey(status);
  if (s.includes("PARTIAL") || s.includes("SEBAGIAN")) return false;
  return (
    s === "RECEIVED" ||
    s === "FULL_RECEIVED" ||
    s === "DITERIMA" ||
    s === "DITERIMA LENGKAP" ||
    s === "DONE"
  );
}

function calcAgingHours(dateStr: string): number | null {
  const s = dateStr.trim();
  if (!s) return null;

  const idMatch = s.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);
  const ms = idMatch
    ? Date.UTC(Number(idMatch[3]), Number(idMatch[2]) - 1, Number(idMatch[1]))
    : Date.parse(s);

  if (!Number.isFinite(ms)) return null;
  const diff = (Date.now() - ms) / (1000 * 60 * 60);
  return diff >= 0 ? Math.round(diff) : 0;
}

function formatAgingLabel(hours: number | null): string {
  if (hours == null) return "Tanggal tidak valid";
  if (hours < 24) return `${hours} jam`;
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  return remHours > 0 ? `${days} hari ${remHours} jam` : `${days} hari`;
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
    const [
      mrRes,
      poRes,
      poItemsRes,
      logRes,
      grItemsRes,
      vendorRes,
      invRes,
      projectRes,
    ] = await Promise.all([
      readSheetWithHealth(sheets, SHEET_ID, `${TAB_MR}!A1:P2000`),
      readSheetWithHealth(sheets, SHEET_ID, `${TAB_PO}!A1:R2000`),
      readSheetWithHealth(sheets, SHEET_ID, `${TAB_PO_ITEMS}!A1:N5000`),
      readSheetWithHealth(sheets, SHEET_ID, `${TAB_LOG}!A1:K5000`),
      readSheetWithHealth(sheets, SHEET_ID, `${TAB_GR_ITEMS}!A1:J5000`),
      readSheetWithHealth(sheets, SHEET_ID, `${TAB_VENDOR}!A1:Q1000`),
      readSheetWithHealth(sheets, SHEET_ID, `${TAB_INV}!A1:P2000`),
      readSheetWithHealth(sheets, SHEET_ID, `${TAB_PROJECT}!A1:E500`),
    ]);

    const sourceHealth = {
      mr: mrRes.status,
      po: poRes.status,
      poItems: poItemsRes.status,
      logistik: logRes.status,
      grItems: grItemsRes.status,
      vendor: vendorRes.status,
      invoice: invRes.status,
      project: projectRes.status,
    };

    const coreSources = [
      sourceHealth.mr,
      sourceHealth.po,
      sourceHealth.logistik,
      sourceHealth.vendor,
      sourceHealth.invoice,
    ];
    const failedCore = coreSources.filter((s) => s !== "CONNECTED").length;
    const integrationStatus =
      failedCore === 0
        ? "CONNECTED"
        : failedCore === coreSources.length
        ? "SOURCE_UNAVAILABLE"
        : "PARTIAL_FAILURE";

    // 1. Project lookup
    const projectNameMap = new Map<string, string>();
    for (const r of projectRes.rows.slice(1)) {
      const id = normKey(r?.[0]);
      const name = safeStr(r?.[1]).trim();
      if (id && name) projectNameMap.set(id, name);
    }
    const resolveProjectName = (projectId: string): string => {
      const key = normKey(projectId);
      return projectNameMap.get(key) || PROJECT_LABELS[key] || "";
    };

    // 2. Vendor lookup (kolom P = r[15] sesuai MASTER_VENDOR A:Q)
    const vendorMap = new Map<string, { name: string; status: string }>();
    for (const r of vendorRes.rows.slice(1)) {
      const id = safeStr(r?.[0]).trim();
      if (!id) continue;
      vendorMap.set(normKey(id), {
        name: safeStr(r?.[1]).trim() || id,
        status: safeStr(r?.[15] || "UNKNOWN").trim() || "UNKNOWN",
      });
    }

    // 3. Item-level GR reconciliation (jika PO_ITEMS & GR_ITEMS tersedia)
    const hasItemLevelGr =
      poItemsRes.status === "CONNECTED" &&
      grItemsRes.status === "CONNECTED" &&
      poItemsRes.rows.length > 1;

    const acceptedByPoItem = new Map<string, number>();
    if (hasItemLevelGr) {
      for (const r of grItemsRes.rows.slice(1)) {
        const poKey = normPo(r?.[1]);
        const itemKey = normKey(r?.[2] || r?.[3]); // po_item_id atau kode_item
        const acceptedQty = toNum(r?.[6], 0);
        if (!poKey || !itemKey) continue;
        const k = `${poKey}::${itemKey}`;
        acceptedByPoItem.set(k, (acceptedByPoItem.get(k) ?? 0) + acceptedQty);
      }
    }

    const itemLevelPoGrMap = new Map<
      string,
      { totalLines: number; fullLines: number; partialLines: number }
    >();
    if (hasItemLevelGr) {
      for (const r of poItemsRes.rows.slice(1)) {
        const poKey = normPo(r?.[0]);
        const lineNo = safeStr(r?.[1]).trim();
        const codeItem = normKey(r?.[3]);
        const orderedQty = toNum(r?.[8], 0);
        if (!poKey) continue;

        const acceptedA = acceptedByPoItem.get(`${poKey}::${normKey(lineNo)}`) ?? 0;
        const acceptedB = codeItem
          ? acceptedByPoItem.get(`${poKey}::${codeItem}`) ?? 0
          : 0;
        const accepted = Math.max(acceptedA, acceptedB);

        const cur = itemLevelPoGrMap.get(poKey) ?? {
          totalLines: 0,
          fullLines: 0,
          partialLines: 0,
        };
        cur.totalLines += 1;
        if (orderedQty > 0 && accepted >= orderedQty) {
          cur.fullLines += 1;
        } else if (accepted > 0) {
          cur.partialLines += 1;
        }
        itemLevelPoGrMap.set(poKey, cur);
      }
    }

    // 4. Logistics header aggregation per PO (tanpa fallback ke MR)
    type LogAgg = {
      sj_list: string[];
      qty_terima: number;
      status_terima_raw: string;
      tgl_terima: string;
      record_count: number;
    };
    const logByPo = new Map<string, LogAgg>();
    for (const r of logRes.rows.slice(1)) {
      const poKey = normPo(r?.[3]);
      if (!poKey) continue;

      const no_sj = safeStr(r?.[4]).trim();
      const tgl_terima = safeStr(r?.[5]).trim();
      const qty = toNum(r?.[8], 0);
      const st = safeStr(r?.[9]).trim() || "Belum ada GR";

      const cur = logByPo.get(poKey) ?? {
        sj_list: [],
        qty_terima: 0,
        status_terima_raw: st,
        tgl_terima,
        record_count: 0,
      };
      cur.record_count += 1;
      cur.qty_terima += qty;
      if (no_sj && !cur.sj_list.includes(no_sj)) cur.sj_list.push(no_sj);
      if (tgl_terima && (!cur.tgl_terima || tgl_terima > cur.tgl_terima)) {
        cur.tgl_terima = tgl_terima;
      }
      cur.status_terima_raw = st;
      logByPo.set(poKey, cur);
    }

    // 5. MR list
    const mrListAll = mrRes.rows
      .slice(1)
      .map((r, idx) => ({
        rowNumber: idx + 2,
        mr_id: safeStr(r?.[0]).trim(),
        tanggal: safeStr(r?.[1]).trim(),
        project_id: safeStr(r?.[2]).trim(),
        project_name: resolveProjectName(safeStr(r?.[2]).trim()),
        nama_item: safeStr(r?.[3]).trim(),
        qty: toNum(r?.[4], 0),
        satuan: safeStr(r?.[5]).trim(),
        prioritas: safeStr(r?.[6]).trim(),
        status: normKey(r?.[7] || "PENDING"),
        requester: safeStr(r?.[8]).trim(),
        tgl_dibutuhkan: safeStr(r?.[9]).trim(),
        file_url: safeStr(r?.[10]).trim(),
        catatan: safeStr(r?.[11]).trim(),
        approver_id: safeStr(r?.[12]).trim(),
        submitted_at: safeStr(r?.[13]).trim(),
      }))
      .filter((m) => m.mr_id || m.project_id);

    // 6. PO list
    const poListAll = poRes.rows
      .slice(1)
      .map((r, idx) => {
        const no_po = safeStr(r?.[0]).trim();
        const poKey = normPo(no_po);
        const mr_id = safeStr(r?.[2]).trim();
        const project_id = safeStr(r?.[3]).trim();
        const vendor_id = safeStr(r?.[4]).trim();
        const vendorMeta = vendorMap.get(normKey(vendor_id));
        const logInfo = logByPo.get(poKey);
        const qty_po = toNum(r?.[6], 0);
        const total_po = toNum(r?.[12], 0);
        const status_po = normKey(r?.[14] || "DRAFT");
        const qty_terima = logInfo?.qty_terima ?? 0;

        let gr_status: "NO_GR" | "PARTIALLY_RECEIVED" | "RECEIVED" = "NO_GR";
        const itemStats = itemLevelPoGrMap.get(poKey);

        if (hasItemLevelGr && itemStats && itemStats.totalLines > 0) {
          if (itemStats.fullLines === itemStats.totalLines) {
            gr_status = "RECEIVED";
          } else if (itemStats.fullLines > 0 || itemStats.partialLines > 0) {
            gr_status = "PARTIALLY_RECEIVED";
          }
        } else if (logInfo && logInfo.record_count > 0) {
          if (qty_po > 0 && qty_terima >= qty_po) {
            gr_status = "RECEIVED";
          } else if (
            qty_po === 0 &&
            isFullReceivedStatusText(logInfo.status_terima_raw)
          ) {
            gr_status = "RECEIVED";
          } else {
            gr_status = "PARTIALLY_RECEIVED";
          }
        }

        const isCancelledOrDraft = [
          "CANCELLED",
          "REJECTED",
          "DRAFT",
          "INCOMPLETE_ITEMS",
        ].includes(status_po);
        const isClosed = status_po === "CLOSED";
        const isFullGr = gr_status === "RECEIVED" || status_po === "RECEIVED";
        const requiresGr = COMMITMENT_PO_STATUSES.has(status_po) && !isFullGr;

        return {
          rowNumber: idx + 2,
          no_po,
          mr_id,
          project_id,
          project_name: resolveProjectName(project_id),
          vendor_id,
          vendor_name: vendorMeta?.name || vendor_id || "Unknown Vendor",
          vendor_status: vendorMeta?.status || "NOT_FOUND",
          qty_po,
          total_po,
          status_po,
          no_sj: logInfo ? logInfo.sj_list.join(", ") : "",
          tgl_terima: logInfo?.tgl_terima || "",
          qty_terima,
          gr_status,
          gr_granularity:
            hasItemLevelGr && itemStats ? "ITEM_LEVEL" : "HEADER_FALLBACK",
          status_terima:
            gr_status === "RECEIVED"
              ? "Diterima Lengkap (GR)"
              : gr_status === "PARTIALLY_RECEIVED"
              ? "Diterima Sebagian (Partial GR)"
              : "Belum ada GR",
          is_full_gr: isFullGr,
          requires_gr: requiresGr,
          is_outstanding_commitment: requiresGr && !isClosed,
          is_anomaly_zero: !isCancelledOrDraft && total_po <= 0,
        };
      })
      .filter((p) => p.no_po);

    const poMap = new Map(poListAll.map((p) => [normPo(p.no_po), p]));

    // 7. Invoices
    const invoicesAll = invRes.rows
      .slice(1)
      .map((r, idx) => {
        const no_po = safeStr(r?.[4]).trim();
        const po = poMap.get(normPo(no_po));
        const vendor_id = safeStr(r?.[7]).trim() || po?.vendor_id || "";
        const vendorMeta = vendorMap.get(normKey(vendor_id));
        const nilai_invoice = toNum(r?.[8], 0);
        const total_po = po?.total_po ?? 0;
        const raw3Way = normKey(r?.[10] || "PENDING_GR");
        const rawAp = normKey(r?.[13] || "NOT_READY");
        const status_3way = raw3Way === "READY_AP" ? "MATCHED" : raw3Way;
        const status_ap =
          raw3Way === "READY_AP" && rawAp === "NOT_READY" ? "READY_AP" : rawAp;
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

    // 8. Filter konsisten
    const matchFilter = (projectId: string, haystacks: string[]) => {
      if (
        projectFilter &&
        projectFilter !== "ALL" &&
        normKey(projectId) !== projectFilter
      ) {
        return false;
      }
      if (!q) return true;
      return haystacks.some((s) => safeStr(s).toLowerCase().includes(q));
    };

    const mrList = mrListAll.filter((m) =>
      matchFilter(m.project_id, [
        m.mr_id,
        m.project_id,
        m.project_name,
        m.nama_item,
        m.requester,
      ])
    );

    const poList = poListAll.filter((p) =>
      matchFilter(p.project_id, [
        p.no_po,
        p.mr_id,
        p.vendor_name,
        p.project_id,
        p.project_name,
      ])
    );

    const invoices = invoicesAll
      .filter((i) =>
        matchFilter(i.project_id, [
          i.no_invoice,
          i.no_po,
          i.vendor_name,
          i.project_id,
          i.project_name,
        ])
      )
      .reverse();

    // 9. MR summary (unik per mr_id)
    const mrProjectMap = new Map<
      string,
      {
        project_id: string;
        project_name: string;
        proyek: string;
        mrIds: Set<string>;
        jumlahMR: number;
        jumlahItem: number;
        totalQty: number;
        pendingMrIds: Set<string>;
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
        mrIds: new Set<string>(),
        jumlahMR: 0,
        jumlahItem: 0,
        totalQty: 0,
        pendingMrIds: new Set<string>(),
        pendingMR: 0,
        status: "DONE",
      };
      if (m.mr_id) cur.mrIds.add(m.mr_id);
      cur.jumlahItem += 1;
      cur.totalQty += m.qty;
      if (!TERMINAL_MR_STATUSES.has(m.status)) {
        if (m.mr_id) cur.pendingMrIds.add(m.mr_id);
        cur.status = "OPEN";
      }
      mrProjectMap.set(key, cur);
    }

    const mrSummary = Array.from(mrProjectMap.values()).map((entry) => ({
      project_id: entry.project_id,
      project_name: entry.project_name,
      proyek: entry.proyek,
      jumlahMR: entry.mrIds.size || entry.jumlahItem,
      jumlahItem: entry.jumlahItem,
      totalQty: entry.totalQty,
      pendingMR: entry.pendingMrIds.size,
      status: entry.status,
    }));

    const uniqueMrCount = new Set(mrList.map((m) => m.mr_id).filter(Boolean))
      .size;
    const totalMrQty = mrList.reduce((acc, m) => acc + m.qty, 0);

    // 10. Approval Queue (eksplisit status approval, pisah flag unassigned vs SLA)
    const approvalCandidateList = mrList.filter((m) =>
      APPROVAL_QUEUE_STATUSES.has(m.status)
    );

    const approvalQueue = approvalCandidateList
      .map((m) => {
        const refDate = m.submitted_at || m.tanggal;
        const agingHours = calcAgingHours(refDate);
        const docAgeHours = calcAgingHours(m.tanggal);
        const isSlaBreached = agingHours != null && agingHours >= 48;
        const isApproverUnassigned = !m.approver_id;

        const flags: string[] = [];
        if (isApproverUnassigned) flags.push("APPROVER_UNASSIGNED");
        if (isSlaBreached) flags.push("SLA_BREACHED");
        if (flags.length === 0) flags.push("PENDING_APPROVAL");

        return {
          mr_id: m.mr_id,
          project_id: m.project_id,
          project_name: m.project_name,
          nama_item: m.nama_item,
          qty: m.qty,
          satuan: m.satuan,
          prioritas: m.prioritas || "NORMAL",
          status: m.status,
          requester: m.requester || "Requester belum diisi",
          approver_id: m.approver_id || "",
          approver_role: isApproverUnassigned
            ? "Data approver belum tersedia"
            : m.approver_id,
          is_approver_unassigned: isApproverUnassigned,
          is_sla_breached: isSlaBreached,
          workflow_flags: flags,
          tanggal: m.tanggal,
          submitted_at: m.submitted_at,
          aging_basis: m.submitted_at ? "SUBMITTED_AT" : "CREATED_AT",
          aging_hours: agingHours,
          doc_age_hours: docAgeHours,
          aging_days: agingHours != null ? Math.floor(agingHours / 24) : null,
          aging_label: formatAgingLabel(agingHours),
          is_stalled: isSlaBreached,
          escalation_status: isSlaBreached ? "ESCALATE" : "ON_TRACK",
          review_url: `/dashboard/purchasing/mr?status=PENDING&mr_id=${encodeURIComponent(
            m.mr_id
          )}`,
        };
      })
      .sort((a, b) => (b.aging_hours ?? -1) - (a.aging_hours ?? -1));

    const pendingApprovalCount = new Set(
      approvalCandidateList.map((m) => m.mr_id || `ROW:${m.rowNumber}`)
    ).size;
    const stalledApprovalCount = approvalQueue.filter(
      (a) => a.is_sla_breached
    ).length;
    const unassignedApproverCount = approvalQueue.filter(
      (a) => a.is_approver_unassigned
    ).length;

    // 11. PO Commitment & GR metrics (null jika sumber gagal)
    const poAvailable = sourceHealth.po === "CONNECTED";
    const grAvailable =
      poAvailable &&
      sourceHealth.logistik === "CONNECTED" &&
      (!hasItemLevelGr || sourceHealth.grItems === "CONNECTED");

    const totalPoIssued = poAvailable
      ? poList.reduce((sum, p) => sum + p.total_po, 0)
      : null;

    const outstandingPoCommitment = poAvailable
      ? poList
          .filter((p) => p.is_outstanding_commitment)
          .reduce((sum, p) => sum + p.total_po, 0)
      : null;

    const openGrCount = grAvailable
      ? poList.filter((p) => p.requires_gr).length
      : null;
    const partialGrCount = grAvailable
      ? poList.filter((p) => p.gr_status === "PARTIALLY_RECEIVED").length
      : null;

    const anomalyPo = poAvailable
      ? poList.filter((p) => p.is_anomaly_zero)
      : [];

    const invAvailable = sourceHealth.invoice === "CONNECTED";
    const mismatchInvoices = invAvailable
      ? invoices.filter((i) => normKey(i.status_3way) === "MISMATCH")
      : [];
    const readyApInvoices = invAvailable
      ? invoices.filter((i) => normKey(i.status_ap) === "READY_AP")
      : [];
    const matchedCount = invAvailable
      ? invoices.filter((i) => normKey(i.status_3way) === "MATCHED").length
      : 0;
    const matchRate =
      invAvailable && invoices.length > 0
        ? Math.round((matchedCount / invoices.length) * 100)
        : null;

    // 12. Exceptions per dokumen unik (no double counting)
    const uniqueFinancialDocs = new Set<string>();
    for (const p of anomalyPo) uniqueFinancialDocs.add(`PO:${p.no_po}`);
    for (const i of mismatchInvoices) {
      uniqueFinancialDocs.add(`INV:${i.invoice_id || i.no_invoice}`);
    }
    const financialExceptionCount =
      poAvailable || invAvailable ? uniqueFinancialDocs.size : null;

    const uniqueProcessDocs = new Set<string>();
    if (sourceHealth.mr === "CONNECTED") {
      for (const m of approvalCandidateList) {
        uniqueProcessDocs.add(`MR:${m.mr_id || m.rowNumber}`);
      }
    }
    if (grAvailable) {
      for (const p of poList) {
        if (p.requires_gr) uniqueProcessDocs.add(`PO:${p.no_po}`);
      }
    }
    const processExceptionCount =
      sourceHealth.mr === "CONNECTED" || grAvailable
        ? uniqueProcessDocs.size
        : null;

    const health = [
      {
        id: "mr_pending_approval",
        label: "MR Menunggu Approval",
        count: sourceHealth.mr === "CONNECTED" ? pendingApprovalCount : null,
        availability: sourceHealth.mr,
        status:
          sourceHealth.mr !== "CONNECTED"
            ? "UNAVAILABLE"
            : pendingApprovalCount === 0
            ? "OK"
            : pendingApprovalCount > 10
            ? "CRITICAL"
            : "WARN",
        note:
          sourceHealth.mr !== "CONNECTED"
            ? "Sumber MR tidak tersedia"
            : `${unassignedApproverCount} tanpa approver`,
        href: "/dashboard/purchasing/mr?status=PENDING",
      },
      {
        id: "approval_stalled",
        label: "Approval Breached (>48 jam)",
        count: sourceHealth.mr === "CONNECTED" ? stalledApprovalCount : null,
        availability: sourceHealth.mr,
        status:
          sourceHealth.mr !== "CONNECTED"
            ? "UNAVAILABLE"
            : stalledApprovalCount === 0
            ? "OK"
            : stalledApprovalCount >= 3
            ? "CRITICAL"
            : "WARN",
        note:
          sourceHealth.mr !== "CONNECTED"
            ? "Sumber MR tidak tersedia"
            : stalledApprovalCount === 0
            ? "SLA approval aman"
            : "Perlu eskalasi approver",
        href: "/dashboard/purchasing/mr?status=PENDING",
      },
      {
        id: "open_gr",
        label: "PO Belum Full GR",
        count: openGrCount,
        availability: grAvailable ? "CONNECTED" : "SOURCE_UNAVAILABLE",
        status: !grAvailable
          ? "UNAVAILABLE"
          : openGrCount === 0
          ? "OK"
          : openGrCount >= 5
          ? "CRITICAL"
          : "WARN",
        note: !grAvailable
          ? "Sumber GR/PO tidak tersedia"
          : openGrCount === 0
          ? "Semua PO issued sudah full GR"
          : `${partialGrCount ?? 0} partial GR`,
        href: "/dashboard/logistik?view=gr",
      },
      {
        id: "po_anomaly",
        label: "PO Anomali Rp0",
        count: poAvailable ? anomalyPo.length : null,
        availability: sourceHealth.po,
        status: !poAvailable
          ? "UNAVAILABLE"
          : anomalyPo.length === 0
          ? "OK"
          : "CRITICAL",
        note: !poAvailable
          ? "Sumber PO tidak tersedia"
          : anomalyPo.length === 0
          ? "Nilai PO valid"
          : "Wajib cek harga PO",
        href: "/dashboard/purchasing/po",
      },
      {
        id: "inv_mismatch",
        label: "Invoice Mismatch",
        count: invAvailable ? mismatchInvoices.length : null,
        availability: sourceHealth.invoice,
        status: !invAvailable
          ? "UNAVAILABLE"
          : mismatchInvoices.length === 0
          ? "OK"
          : "CRITICAL",
        note: !invAvailable
          ? "Sumber Invoice tidak tersedia"
          : "Tahan handoff AP",
        href: "/dashboard/purchasing/invoices",
      },
    ];

    // 13. Vendor performance
    const vendorPerfMap = new Map<
      string,
      {
        vendor_id: string;
        vendor_name: string;
        po_count: number;
        spend: number;
        mismatch_count: number;
      }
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
    for (const i of mismatchInvoices) {
      const key = normKey(i.vendor_id || i.vendor_name);
      const cur = vendorPerfMap.get(key);
      if (cur) cur.mismatch_count += 1;
    }
    const topVendors = Array.from(vendorPerfMap.values())
      .sort((a, b) => b.spend - a.spend)
      .slice(0, 6);

    const projects = Array.from(
      new Set(
        [
          ...mrListAll.map((m) => m.project_id),
          ...poListAll.map((p) => p.project_id),
          ...invoicesAll.map((i) => i.project_id),
        ].filter(Boolean)
      )
    ).sort();

    return NextResponse.json({
      generatedAt: new Date().toISOString(),
      integrationStatus,
      sourceHealth,
      grGranularity: hasItemLevelGr ? "ITEM_LEVEL" : "HEADER_FALLBACK",
      projects,
      kpis: {
        totalMr: sourceHealth.mr === "CONNECTED" ? uniqueMrCount : null,
        totalMrItems: sourceHealth.mr === "CONNECTED" ? mrList.length : null,
        totalMrQty: sourceHealth.mr === "CONNECTED" ? totalMrQty : null,
        pendingMr: sourceHealth.mr === "CONNECTED" ? pendingApprovalCount : null,
        unassignedApproverCount:
          sourceHealth.mr === "CONNECTED" ? unassignedApproverCount : null,
        totalPo: poAvailable ? poList.length : null,
        totalPoSpend: totalPoIssued,
        outstandingPoCommitment,
        openGr: openGrCount,
        partialGrCount,
        invoiceCount: invAvailable ? invoices.length : null,
        matchedCount: invAvailable ? matchedCount : null,
        mismatchCount: invAvailable ? mismatchInvoices.length : null,
        readyApCount: invAvailable ? readyApInvoices.length : null,
        matchRate,
        matchRateBasis: "SHEET_STATUS_LABEL",
        exceptionCount: financialExceptionCount,
        financialExceptionCount,
        processExceptionCount,
        stalledApprovalCount:
          sourceHealth.mr === "CONNECTED" ? stalledApprovalCount : null,
      },
      pipeline: {
        mr: { count: uniqueMrCount, pending: pendingApprovalCount },
        po: {
          count: poList.length,
          spend: totalPoIssued,
          outstanding: outstandingPoCommitment,
        },
        gr: {
          done: grAvailable ? poList.length - (openGrCount ?? 0) : null,
          total: poAvailable ? poList.length : null,
        },
        invoice: { total: invoices.length, mismatch: mismatchInvoices.length },
        ap: { ready: readyApInvoices.length },
      },
      exceptions: {
        anomalyPo,
        mismatchInvoices,
      },
      health,
      approvalQueue,
      topVendors,
      mrSummary,
      poList,
      invoices,
    });
  } catch (err) {
    console.error("PURCHASING OVERVIEW GET ERROR:", err);
    return NextResponse.json(
      {
        error: "Gagal memuat ringkasan Procurement Overview.",
        details:
          process.env.NODE_ENV === "development"
            ? safeStr(err instanceof Error ? err.message : err)
            : undefined,
      },
      { status: 500 }
    );
  }
}
