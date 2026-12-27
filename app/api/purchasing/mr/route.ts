
import { NextRequest, NextResponse } from "next/server";
import { getSheets, SHEET_ID } from "@/lib/googleSheets";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TAB_MR = (process.env.GS_TAB_MR || "MATERIAL_REQUESTS").trim();
const TAB_PO = (process.env.GS_TAB_PO || "PO_REGISTER").trim();
const TAB_PO_ITEMS = (process.env.GS_TAB_PO_ITEMS || "PO_ITEMS").trim();
const TAB_LOGISTIK = (process.env.GS_TAB_LOGISTIK || "LOGISTIK").trim();
const TAB_PROJECTS = (process.env.GS_TAB_PROJECTS || "PROJECTS").trim();
const TAB_PROJECTS_FALLBACK = "MASTER_PROYEK";
const TAB_ITEMS = (process.env.GS_TAB_ITEM || "MASTER_ITEM").trim();
const TAB_UNITS = (process.env.GS_TAB_UNIT || "MASTER_UNIT").trim();
const TAB_UNIT_CONV = (
  process.env.GS_TAB_UNIT_CONV || "ITEM_UNIT_CONVERSION"
).trim();

type MrItemInput = {
  kode_item?: string;
  nama_item: string;
  spesifikasi?: string;
  kategori?: string;
  jenis_item?: string;
  qty_mr?: number;
  qty?: number;
  satuan: string;
  tgl_dibutuhkan_item?: string;
  catatan_item?: string;
  request_new_item?: boolean;
};

const DEFAULT_UNITS = [
  { unit_code: "m", nama_satuan: "Meter", kelompok: "Panjang", is_pupr_standard: true },
  { unit_code: "m2", nama_satuan: "Meter Persegi", kelompok: "Luas", is_pupr_standard: true },
  { unit_code: "m3", nama_satuan: "Meter Kubik", kelompok: "Volume", is_pupr_standard: true },
  { unit_code: "kg", nama_satuan: "Kilogram", kelompok: "Berat", is_pupr_standard: true },
  { unit_code: "ton", nama_satuan: "Ton", kelompok: "Berat", is_pupr_standard: true },
  { unit_code: "pcs", nama_satuan: "Pieces", kelompok: "Jumlah", is_pupr_standard: false },
  { unit_code: "unit", nama_satuan: "Unit", kelompok: "Jumlah", is_pupr_standard: false },
  { unit_code: "bh", nama_satuan: "Buah", kelompok: "Jumlah", is_pupr_standard: true },
  { unit_code: "sak", nama_satuan: "Sak", kelompok: "Kemasan", is_pupr_standard: false },
  { unit_code: "btg", nama_satuan: "Batang", kelompok: "Kemasan", is_pupr_standard: false },
  { unit_code: "roll", nama_satuan: "Roll", kelompok: "Kemasan", is_pupr_standard: false },
  { unit_code: "lbr", nama_satuan: "Lembar", kelompok: "Kemasan", is_pupr_standard: false },
  { unit_code: "box", nama_satuan: "Box", kelompok: "Kemasan", is_pupr_standard: false },
  { unit_code: "ls", nama_satuan: "Lump Sum", kelompok: "Pekerjaan", is_pupr_standard: true },
  { unit_code: "set", nama_satuan: "Set", kelompok: "Pekerjaan", is_pupr_standard: false },
  { unit_code: "titik", nama_satuan: "Titik", kelompok: "Pekerjaan", is_pupr_standard: false },
];

function safeStr(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

function toNum(v: unknown, fallback = 0): number {
  if (typeof v === "number") return Number.isFinite(v) ? v : fallback;

  const raw = safeStr(v).trim().replace(/[^\d.,-]/g, "");
  if (!raw) return fallback;

  const normalized =
    raw.includes(",") && raw.includes(".")
      ? raw.replace(/\./g, "").replace(",", ".")
      : raw.includes(",")
        ? raw.replace(",", ".")
        : raw;

  const n = Number(normalized);
  return Number.isFinite(n) ? n : fallback;
}

function normKey(v: unknown): string {
  return safeStr(v).trim().toUpperCase();
}

function normItemText(v: unknown): string {
  return safeStr(v)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function formatYmd(date = new Date()): string {
  return date.toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
}

function parseDateMs(dateStr: string): number {
  const s = dateStr.trim();
  if (!s) return 0;

  const idMatch = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);

  if (idMatch) {
    return Date.UTC(
      Number(idMatch[3]),
      Number(idMatch[2]) - 1,
      Number(idMatch[1])
    );
  }

  const ms = Date.parse(s);
  return Number.isFinite(ms) ? ms : 0;
}

function calcAgingHours(dateStr: string): number | null {
  const ms = parseDateMs(dateStr);
  if (!ms) return null;

  const diff = (Date.now() - ms) / (1000 * 60 * 60);
  return diff >= 0 ? Math.round(diff) : 0;
}

function formatAgingLabel(hours: number | null): string {
  if (hours == null) return "—";
  if (hours < 24) return `${hours} jam`;

  const days = Math.floor(hours / 24);
  const rem = hours % 24;

  return rem > 0 ? `${days} hari ${rem} jam` : `${days} hari`;
}

function normalizeMrStatus(raw: string): string {
  const s = normKey(raw);

  if (!s || s === "PENDING" || s === "PENDING REVIEW" || s === "PENDING_REVIEW") {
    return "PENDING_REVIEW";
  }

  if (s === "DRAFT") return "DRAFT";
  if (s === "SUBMITTED") return "SUBMITTED";
  if (s === "APPROVED") return "APPROVED";
  if (s === "PARTIALLY ORDERED" || s === "PARTIALLY_ORDERED") return "PARTIALLY_ORDERED";
  if (s === "ORDERED") return "ORDERED";
  if (s === "PARTIALLY RECEIVED" || s === "PARTIALLY_RECEIVED") return "PARTIALLY_RECEIVED";
  if (s === "RECEIVED" || s === "DONE" || s === "SELESAI") return "RECEIVED";
  if (s === "REJECTED") return "REJECTED";
  if (s === "CANCELLED") return "CANCELLED";
  if (s === "CLOSED") return "CLOSED";

  return s;
}

function buildNextMrId(existingIds: string[], dateStr: string): string {
  const compactDate = dateStr.replace(/[^0-9]/g, "").slice(0, 8);

  const yymmdd =
    compactDate.length === 8
      ? compactDate.slice(2)
      : formatYmd().replace(/-/g, "").slice(2);

  const prefix = `MR-${yymmdd}-`;
  let maxSeq = 0;

  for (const raw of existingIds) {
    const id = safeStr(raw).trim().toUpperCase();
    if (!id.startsWith(prefix)) continue;

    const n = Number(id.slice(prefix.length));
    if (Number.isInteger(n) && n > maxSeq) maxSeq = n;
  }

  return `${prefix}${String(maxSeq + 1).padStart(3, "0")}`;
}

function buildMrLineId(mrId: string, index: number): string {
  const safeId = mrId.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
  return `${safeId}-L${String(index + 1).padStart(3, "0")}`;
}

async function safeGetValues(
  sheets: ReturnType<typeof getSheets>,
  spreadsheetId: string,
  range: string
): Promise<string[][]> {
  try {
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    });

    return (res.data.values ?? []) as string[][];
  } catch {
    return [];
  }
}

// ============================================================
// GET MATERIAL REQUEST
// ============================================================

export async function GET(req: NextRequest) {
  try {
    if (!SHEET_ID) {
      return NextResponse.json(
        { error: "GS_SHEET_ID belum diatur." },
        { status: 500 }
      );
    }

    const { searchParams } = new URL(req.url);

    const projectFilter = normKey(
      searchParams.get("project_id") || searchParams.get("projectId") || ""
    );

    const statusFilter = normKey(searchParams.get("status") || "");
    const mrIdFilter = normKey(searchParams.get("mr_id") || "");
    const requesterFilter = safeStr(searchParams.get("requester"))
      .trim()
      .toLowerCase();

    const sheets = getSheets();

    const [
      mrRows,
      poRows,
      poItemRows,
      logRows,
      projRowsPrimary,
      masterItemRows,
      unitRows,
      convRows,
    ] = await Promise.all([
      safeGetValues(sheets, SHEET_ID, `${TAB_MR}!A1:Q3000`),
      safeGetValues(sheets, SHEET_ID, `${TAB_PO}!A1:R2000`),
      safeGetValues(sheets, SHEET_ID, `${TAB_PO_ITEMS}!A1:N8000`),
      safeGetValues(sheets, SHEET_ID, `${TAB_LOGISTIK}!A1:K2000`),
      safeGetValues(sheets, SHEET_ID, `${TAB_PROJECTS}!A1:J500`),
      safeGetValues(sheets, SHEET_ID, `${TAB_ITEMS}!A1:R3000`),
      safeGetValues(sheets, SHEET_ID, `${TAB_UNITS}!A1:D500`),
      safeGetValues(sheets, SHEET_ID, `${TAB_UNIT_CONV}!A1:D3000`),
    ]);

    const projRows =
      projRowsPrimary.length > 1
        ? projRowsPrimary
        : await safeGetValues(
            sheets,
            SHEET_ID,
            `${TAB_PROJECTS_FALLBACK}!A1:J500`
          );

    const projectSet = new Set<string>();
    const projectNames: Record<string, string> = {};

    const projectCatalog: Array<{
      project_id: string;
      nama_proyek: string;
      status: string;
    }> = [];

    for (let i = 1; i < projRows.length; i++) {
      const r = projRows[i] ?? [];
      const code = safeStr(r[0]).trim();
      const name = safeStr(r[1]).trim();
      const status = safeStr(r[6]).trim() || "ACTIVE";

      if (code) {
        projectSet.add(code);

        if (name) projectNames[code] = name;

        projectCatalog.push({
          project_id: code,
          nama_proyek: name || code,
          status,
        });
      }
    }

    const catalog = masterItemRows
      .slice(1)
      .map((r) => {
        const validasiFinance = normKey(r?.[16] || "PENDING");
        const statusItem = safeStr(r?.[17]).trim() || "Pending Review";

        return {
          kode_item: safeStr(r?.[0]).trim(),
          nama_item: safeStr(r?.[1]).trim(),
          jenis_item: safeStr(r?.[2]).trim() || "MATERIAL",
          kategori: safeStr(r?.[3]).trim(),
          spesifikasi: safeStr(r?.[4]).trim(),
          brand: safeStr(r?.[5]).trim(),
          satuan_utama: safeStr(r?.[6]).trim(),
          satuan_pembelian: safeStr(r?.[7]).trim(),
          validasi_finance: validasiFinance,
          status_item: statusItem,
          is_po_ready:
            normKey(statusItem) === "ACTIVE" &&
            validasiFinance === "APPROVED",
        };
      })
      .filter((i) => i.kode_item && i.nama_item);

    const units =
      unitRows.length > 1
        ? unitRows
            .slice(1)
            .map((r) => ({
              unit_code: safeStr(r?.[0]).trim(),
              nama_satuan: safeStr(r?.[1]).trim() || safeStr(r?.[0]).trim(),
              kelompok: safeStr(r?.[2]).trim() || "Umum",
              is_pupr_standard: normKey(r?.[3]) === "TRUE",
            }))
            .filter((u) => u.unit_code)
        : DEFAULT_UNITS;

    const conversions = convRows
      .slice(1)
      .map((r) => ({
        kode_item: safeStr(r?.[0]).trim(),
        from_unit: safeStr(r?.[1]).trim(),
        to_unit: safeStr(r?.[2]).trim(),
        factor: toNum(r?.[3], 1),
      }))
      .filter((c) => c.kode_item && c.from_unit && c.to_unit);

    // ========================================================
    // PO LOOKUP
    // PO_ITEMS N = mr_line_id
    // ========================================================

    const poByMr = new Map<
      string,
      { no_po_list: string[]; qty_ordered: number }
    >();

    const poStatusByNo = new Map<string, string>();

    for (let i = 1; i < poRows.length; i++) {
      const r = poRows[i] ?? [];

      const noPo = safeStr(r[0]).trim();
      const mrIdKey = normKey(r[2]);
      const statusPo = normKey(r[14]);

      if (noPo) {
        poStatusByNo.set(normKey(noPo), statusPo);
      }

      if (!mrIdKey) continue;

      const cur = poByMr.get(mrIdKey) ?? {
        no_po_list: [],
        qty_ordered: 0,
      };

      if (noPo && !cur.no_po_list.includes(noPo)) {
        cur.no_po_list.push(noPo);
      }

      poByMr.set(mrIdKey, cur);
    }

    const orderedByMrLine = new Map<string, number>();
    const orderedByMrItem = new Map<string, number>();
    const orderedByMrName = new Map<string, number>();

    const inactivePoStatuses = new Set([
      "CANCELLED",
      "REJECTED",
      "INCOMPLETE_ITEMS",
    ]);

    for (let i = 1; i < poItemRows.length; i++) {
      const r = poItemRows[i] ?? [];

      const noPo = normKey(r[0]);
      const mrId = normKey(r[2]);
      const kodeItem = normKey(r[3]);
      const namaItemNorm = normItemText(r[4]);
      const qtyPo = toNum(r[8], 0);
      const mrLineId = normKey(r[13]);

      if (!mrId || qtyPo <= 0) continue;

      const poStatus = poStatusByNo.get(noPo) || "";

      if (inactivePoStatuses.has(poStatus)) continue;

      if (mrLineId) {
        orderedByMrLine.set(
          mrLineId,
          (orderedByMrLine.get(mrLineId) ?? 0) + qtyPo
        );
      } else {
        if (kodeItem) {
          const key = `${mrId}::${kodeItem}`;

          orderedByMrItem.set(
            key,
            (orderedByMrItem.get(key) ?? 0) + qtyPo
          );
        }

        if (namaItemNorm) {
          const key = `${mrId}::${namaItemNorm}`;

          orderedByMrName.set(
            key,
            (orderedByMrName.get(key) ?? 0) + qtyPo
          );
        }
      }
    }

    // ========================================================
    // LOGISTIK LOOKUP
    // ========================================================

    const logByMr = new Map<
      string,
      { no_po: string; qty_received: number; status_terima: string }
    >();

    const receivedByMrItem = new Map<string, number>();

    for (let i = 1; i < logRows.length; i++) {
      const r = logRows[i] ?? [];

      const mrIdKey = normKey(r[1]);
      if (!mrIdKey) continue;

      const prev = logByMr.get(mrIdKey);

      const noPo = safeStr(r[3]).trim();
      const itemNameNorm = normItemText(r[5] || r[4]);
      const qtyTerima = toNum(r[8], 0);
      const statusTerima = safeStr(r[9]).trim();

      logByMr.set(mrIdKey, {
        no_po: noPo || prev?.no_po || "",
        qty_received: (prev?.qty_received ?? 0) + qtyTerima,
        status_terima: statusTerima || prev?.status_terima || "",
      });

      if (itemNameNorm) {
        const rk = `${mrIdKey}::${itemNameNorm}`;

        receivedByMrItem.set(
          rk,
          (receivedByMrItem.get(rk) ?? 0) + qtyTerima
        );
      }
    }

    // ========================================================
    // BUILD MR ITEMS
    // ========================================================

    const todayYmd = formatYmd();
    const allItems: any[] = [];

    for (let i = 1; i < mrRows.length; i++) {
      const r = mrRows[i] ?? [];

      const mrId = safeStr(r[0]).trim();
      const tanggal = safeStr(r[1]).trim();
      const projectId = safeStr(r[2]).trim();
      const namaItem = safeStr(r[3]).trim();

      if (!mrId && !projectId && !namaItem) continue;

      if (projectId) projectSet.add(projectId);

      const mrKey = normKey(mrId);
      const qtyNum = toNum(r[4], 0);
      const satuan = (safeStr(r[5]).trim() || "UNIT").toUpperCase();
      const prioritas = safeStr(r[6]).trim() || "NORMAL";
      const rawStatus = safeStr(r[7]).trim() || "PENDING";
      const canonicalStatus = normalizeMrStatus(rawStatus);
      const requester = safeStr(r[8]).trim();
      const tglDibutuhkan = safeStr(r[9]).trim();
      const fileUrl = safeStr(r[10]).trim();
      const catatan = safeStr(r[11]).trim();
      const approverId = safeStr(r[12]).trim();
      const submittedAt = safeStr(r[13]).trim();
      const kodeItem = safeStr(r[14]).trim();
      const mrLineId = safeStr(r[15]).trim();
      const spesifikasi = safeStr(r[16]).trim();

      const poInfo = poByMr.get(mrKey);
      const logInfo = logByMr.get(mrKey);
      const itemNorm = normItemText(namaItem);

      const exactLineOrdered = mrLineId
        ? orderedByMrLine.get(normKey(mrLineId))
        : undefined;

      const legacyOrderedByCode = kodeItem
        ? orderedByMrItem.get(`${mrKey}::${normKey(kodeItem)}`)
        : undefined;

      const legacyOrderedByName = itemNorm
        ? orderedByMrName.get(`${mrKey}::${itemNorm}`)
        : undefined;

      const qtyOrdered =
        exactLineOrdered ??
        legacyOrderedByCode ??
        legacyOrderedByName ??
        0;

      const itemReceivedByName = itemNorm
        ? receivedByMrItem.get(`${mrKey}::${itemNorm}`)
        : undefined;

      const qtyReceived = itemReceivedByName ?? logInfo?.qty_received ?? 0;
      const qtyOutstanding = Math.max(0, qtyNum - qtyReceived);

      const noPoCombined =
        poInfo?.no_po_list.join(", ") || logInfo?.no_po || "";

      const hasPoRef = Boolean(noPoCombined);
      const poQtyUnlinked =
        hasPoRef && qtyOrdered === 0 && qtyReceived === 0;

      let fulfillmentStatus: "OPEN" | "PARTIAL" | "COMPLETE" = "OPEN";
      let fulfillmentLabel = "Belum Dipesan";

      if (
        (qtyNum > 0 && qtyReceived >= qtyNum) ||
        canonicalStatus === "RECEIVED"
      ) {
        fulfillmentStatus = "COMPLETE";
        fulfillmentLabel = "Diterima Lengkap";
      } else if (qtyReceived > 0 && qtyReceived < qtyNum) {
        fulfillmentStatus = "PARTIAL";
        fulfillmentLabel = "Parsial · Menunggu GR";
      } else if (qtyOrdered > 0 && qtyOrdered < qtyNum) {
        fulfillmentStatus = "PARTIAL";
        fulfillmentLabel = "Parsial · Sebagian PO";
      } else if (qtyOrdered >= qtyNum && qtyNum > 0) {
        fulfillmentStatus = "OPEN";
        fulfillmentLabel = "Dipesan · Menunggu GR";
      } else if (hasPoRef) {
        fulfillmentStatus = "OPEN";
        fulfillmentLabel = "PO Terbit · Qty Belum Ter-link";
      }

      let effectiveStatus = canonicalStatus;

      if (
        qtyNum > 0 &&
        qtyOrdered > 0 &&
        qtyOrdered < qtyNum &&
        canonicalStatus === "ORDERED"
      ) {
        effectiveStatus = "PARTIALLY_ORDERED";
      } else if (
        qtyNum > 0 &&
        qtyReceived > 0 &&
        qtyReceived < qtyNum &&
        canonicalStatus !== "RECEIVED"
      ) {
        effectiveStatus = "PARTIALLY_RECEIVED";
      }

      const agingRef = submittedAt || tanggal;

      const agingHours =
        effectiveStatus === "DRAFT" ? null : calcAgingHours(agingRef);

      const isTerminal = [
        "RECEIVED",
        "REJECTED",
        "CANCELLED",
        "CLOSED",
      ].includes(effectiveStatus);

      const isStalled =
        !isTerminal &&
        effectiveStatus !== "DRAFT" &&
        agingHours != null &&
        agingHours >= 48;

      const isOverdue =
        !isTerminal &&
        effectiveStatus !== "DRAFT" &&
        Boolean(tglDibutuhkan) &&
        tglDibutuhkan < todayYmd &&
        fulfillmentStatus !== "COMPLETE";

      const isBackfill =
        catatan.toLowerCase().includes("backfill") ||
        (canonicalStatus === "RECEIVED" &&
          qtyOrdered === 0 &&
          qtyReceived > 0);

      allItems.push({
        rowNumber: i + 1,
        mr_id: mrId,
        mr_line_id: mrLineId,
        tanggal,
        project_id: projectId,
        project_name: projectNames[projectId] || "",
        kode_item: kodeItem,
        nama_item: namaItem,
        spesifikasi,
        qty: String(qtyNum),
        qty_requested: qtyNum,
        qty_ordered: qtyOrdered,
        qty_received: qtyReceived,
        qty_outstanding: qtyOutstanding,
        fulfillment_status: fulfillmentStatus,
        fulfillment_label: fulfillmentLabel,
        po_qty_unlinked: poQtyUnlinked,
        satuan,
        prioritas,
        status: rawStatus,
        status_baku: effectiveStatus,
        requester,
        approver: approverId || "Approver belum ditetapkan",
        approver_id: approverId,
        submitted_at: submittedAt,
        tgl_dibutuhkan: tglDibutuhkan,
        aging_hours: agingHours,
        aging_label: formatAgingLabel(agingHours),
        is_stalled: isStalled,
        is_overdue: isOverdue,
        source_type: isBackfill ? "BACKFILL" : "OPERATIONAL",
        file_url: fileUrl,
        catatan,
        no_po: noPoCombined,
        status_terima: logInfo?.status_terima || "",
      });
    }

    allItems.sort((a, b) => {
      const msA = parseDateMs(a.submitted_at || a.tanggal);
      const msB = parseDateMs(b.submitted_at || b.tanggal);

      if (msB !== msA) return msB - msA;
      if (b.rowNumber !== a.rowNumber) return b.rowNumber - a.rowNumber;

      return b.mr_id.localeCompare(a.mr_id);
    });

    const items = allItems.filter((item) => {
      if (
        projectFilter &&
        projectFilter !== "ALL" &&
        normKey(item.project_id) !== projectFilter
      ) {
        return false;
      }

      if (statusFilter && statusFilter !== "ALL") {
        const matchRaw = normKey(item.status) === statusFilter;
        const matchBaku = normKey(item.status_baku) === statusFilter;

        const matchPendingAlias =
          statusFilter === "PENDING" &&
          item.status_baku === "PENDING_REVIEW";

        if (!matchRaw && !matchBaku && !matchPendingAlias) return false;
      }

      if (mrIdFilter && !normKey(item.mr_id).includes(mrIdFilter)) {
        return false;
      }

      if (
        requesterFilter &&
        !item.requester.toLowerCase().includes(requesterFilter)
      ) {
        return false;
      }

      return true;
    });

    const summary = {
      total: allItems.length,
      draft: allItems.filter((x) => x.status_baku === "DRAFT").length,
      pending_review: allItems.filter((x) =>
        ["PENDING_REVIEW", "SUBMITTED"].includes(x.status_baku)
      ).length,
      approved: allItems.filter((x) => x.status_baku === "APPROVED").length,
      po_issued: allItems.filter((x) =>
        [
          "ORDERED",
          "PARTIALLY_ORDERED",
          "PARTIALLY_RECEIVED",
        ].includes(x.status_baku)
      ).length,
      received: allItems.filter((x) => x.status_baku === "RECEIVED").length,
      rejected: allItems.filter((x) => x.status_baku === "REJECTED").length,
      overdue: allItems.filter((x) => x.is_overdue).length,
      stalled: allItems.filter((x) => x.is_stalled).length,
      partial: allItems.filter((x) => x.fulfillment_status === "PARTIAL").length,
    };

    const projects = Array.from(projectSet).sort((a, b) =>
      a.localeCompare(b, "id")
    );

    return NextResponse.json({
      items,
      summary,
      projects,
      projectNames,
      projectCatalog,
      catalog,
      units,
      conversions,
      total: items.length,
    });
  } catch (err) {
    console.error("MR GET ERROR:", err);

    return NextResponse.json(
      { error: "Gagal memuat data Material Request." },
      { status: 500 }
    );
  }
}

// ============================================================
// POST MATERIAL REQUEST
// ============================================================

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
        { error: "Payload JSON tidak valid." },
        { status: 400 }
      );
    }

    const requestId = safeStr(body.request_id).trim();
    const tanggal =
      safeStr(body.tanggal || body.tanggal_mr).trim() || formatYmd();

    const projectId = safeStr(body.project_id).trim();
    const prioritas = safeStr(body.prioritas).trim().toUpperCase() || "NORMAL";
    const requester = safeStr(body.requester).trim();
    const tglDibutuhkan = safeStr(body.tgl_dibutuhkan).trim();
    const fileUrl = safeStr(body.file_url).trim();
    const catatan = safeStr(body.catatan).trim();
    const approverId = safeStr(body.approver_id).trim();

    const action = normKey(body.action || "SUBMIT");
    const isDraft = action === "DRAFT";

    if (!projectId) {
      return NextResponse.json(
        { error: "Nama/kode proyek wajib dipilih." },
        { status: 400 }
      );
    }

    if (!isDraft && !requester) {
      return NextResponse.json(
        { error: "Nama requester wajib diisi untuk akuntabilitas." },
        { status: 400 }
      );
    }

    const rawItems: MrItemInput[] = Array.isArray(body.items)
      ? body.items
      : [
          {
            kode_item: safeStr(body.kode_item).trim(),
            nama_item: safeStr(body.nama_item).trim(),
            spesifikasi: safeStr(body.spesifikasi).trim(),
            qty_mr: toNum(body.qty, 0),
            satuan: safeStr(body.satuan).trim() || "UNIT",
            tgl_dibutuhkan_item: tglDibutuhkan,
            catatan_item: catatan,
            request_new_item: !safeStr(body.kode_item).trim(),
          },
        ];

    if (rawItems.length === 0) {
      return NextResponse.json(
        { error: "Minimal 1 item MR wajib diisi." },
        { status: 400 }
      );
    }

    if (!isDraft) {
      for (let i = 0; i < rawItems.length; i++) {
        const it = rawItems[i];
        const qtyVal = toNum(it.qty_mr ?? it.qty, 0);

        if (!safeStr(it.nama_item).trim()) {
          return NextResponse.json(
            { error: `Item #${i + 1}: nama item wajib diisi.` },
            { status: 400 }
          );
        }

        if (!Number.isFinite(qtyVal) || qtyVal <= 0) {
          return NextResponse.json(
            { error: `Item #${i + 1}: qty harus lebih dari 0.` },
            { status: 400 }
          );
        }

        if (!safeStr(it.satuan).trim()) {
          return NextResponse.json(
            { error: `Item #${i + 1}: satuan wajib dipilih.` },
            { status: 400 }
          );
        }
      }
    } else if (rawItems.every((it) => !safeStr(it.nama_item).trim())) {
      return NextResponse.json(
        { error: "Isi minimal 1 nama item untuk menyimpan draft." },
        { status: 400 }
      );
    }

    const sheets = getSheets();

    const existingRows = await safeGetValues(
      sheets,
      SHEET_ID,
      `${TAB_MR}!A2:Q3000`
    );

    if (requestId) {
      const marker = `[REQ:${requestId}]`;

      const dupIdx = existingRows.findIndex((r) =>
        safeStr(r?.[11]).includes(marker)
      );

      if (dupIdx !== -1) {
        const existingMrId = safeStr(existingRows[dupIdx]?.[0]).trim();

        return NextResponse.json(
          {
            ok: true,
            deduplicated: true,
            mr_id: existingMrId,
            status: normalizeMrStatus(
              safeStr(existingRows[dupIdx]?.[7])
            ),
            items_count: rawItems.length,
          },
          { status: 200 }
        );
      }
    }

    const mrId =
      safeStr(body.mr_id).trim() ||
      buildNextMrId(
        existingRows.map((r) => r?.[0] ?? ""),
        tanggal
      );

    const status = isDraft ? "DRAFT" : "PENDING_REVIEW";
    const submittedAt = isDraft ? "" : new Date().toISOString();

    const rowsToAppend = rawItems.map((it, index) => {
      const qtyNum = toNum(it.qty_mr ?? it.qty, 0);
      const satuan = (safeStr(it.satuan).trim() || "UNIT").toUpperCase();
      const kodeItem = safeStr(it.kode_item).trim();
      const spesifikasi = safeStr(it.spesifikasi).trim();
      const itemNote = safeStr(it.catatan_item).trim();

      const isPendingMaster = Boolean(it.request_new_item || !kodeItem);

      const mrLineId = buildMrLineId(mrId, index);

      const noteParts = [catatan, itemNote].filter(Boolean);

      if (isPendingMaster) noteParts.push("[PENDING_MASTER_ITEM]");
      if (requestId) noteParts.push(`[REQ:${requestId}]`);

      return [
        mrId,                         // A mr_id
        tanggal,                      // B tanggal
        projectId,                    // C project_id
        safeStr(it.nama_item).trim(), // D nama_item
        qtyNum,                       // E qty
        satuan,                       // F satuan
        prioritas,                    // G prioritas
        status,                       // H status
        requester,                    // I requester
        safeStr(it.tgl_dibutuhkan_item).trim() || tglDibutuhkan, // J
        fileUrl,                      // K file_url
        noteParts.join(" · "),        // L catatan
        approverId,                   // M approver_id
        submittedAt,                  // N submitted_at
        kodeItem,                     // O kode_item
        mrLineId,                     // P mr_line_id
        spesifikasi,                  // Q spesifikasi
      ];
    });

    await sheets.spreadsheets.values.append({
      spreadsheetId: SHEET_ID,
      range: `${TAB_MR}!A:Q`,
      valueInputOption: "USER_ENTERED",
      insertDataOption: "INSERT_ROWS",
      requestBody: { values: rowsToAppend },
    });

    return NextResponse.json(
      {
        ok: true,
        mr_id: mrId,
        status,
        items_count: rowsToAppend.length,
        item: {
          mr_id: mrId,
          mr_line_id: rowsToAppend[0][15],
          tanggal,
          project_id: projectId,
          nama_item: safeStr(rawItems[0].nama_item).trim(),
          spesifikasi: safeStr(rawItems[0].spesifikasi).trim(),
          qty: String(
            toNum(rawItems[0].qty_mr ?? rawItems[0].qty, 0)
          ),
          satuan: (
            safeStr(rawItems[0].satuan).trim() || "UNIT"
          ).toUpperCase(),
          prioritas,
          status,
          requester,
          tgl_dibutuhkan: tglDibutuhkan,
          file_url: fileUrl,
          catatan,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("MR POST ERROR:", err);

    return NextResponse.json(
      { error: "Gagal menyimpan Material Request." },
      { status: 500 }
    );
  }
}

// ============================================================
// PATCH MATERIAL REQUEST
// ============================================================

export async function PATCH(req: NextRequest) {
  try {
    if (!SHEET_ID) {
      return NextResponse.json(
        { error: "GS_SHEET_ID belum diatur." },
        { status: 500 }
      );
    }

    const body = await req.json().catch(() => null);
    const mrId = normKey(body?.mr_id);

    if (!mrId) {
      return NextResponse.json(
        { error: "mr_id wajib diisi." },
        { status: 400 }
      );
    }

    const sheets = getSheets();

    const mrRows = await safeGetValues(
      sheets,
      SHEET_ID,
      `${TAB_MR}!A1:Q3000`
    );

    const targetRow = Number(body?.rowNumber);
    const targetLineId = normKey(body?.mr_line_id);

    const isFieldEditRequest =
      body?.nama_item !== undefined ||
      body?.qty !== undefined ||
      body?.satuan !== undefined ||
      body?.project_id !== undefined ||
      body?.spesifikasi !== undefined ||
      body?.kode_item !== undefined;

    if (
      isFieldEditRequest &&
      (!Number.isInteger(targetRow) || targetRow < 2) &&
      !targetLineId
    ) {
      return NextResponse.json(
        {
          error:
            "Edit item wajib menyertakan rowNumber atau mr_line_id agar baris MR yang benar dapat diidentifikasi.",
        },
        { status: 400 }
      );
    }

    const matchingIndices: number[] = [];

    for (let i = 1; i < mrRows.length; i++) {
      if (normKey(mrRows[i]?.[0]) !== mrId) continue;

      const currentLineId = normKey(mrRows[i]?.[15]);

      const matchRow =
        Number.isInteger(targetRow) &&
        targetRow >= 2 &&
        targetRow === i + 1;

      const matchLine =
        targetLineId !== "" &&
        currentLineId === targetLineId;

      const matchWholeMr =
        !isFieldEditRequest &&
        !targetLineId &&
        !Number.isInteger(targetRow);

      if (matchRow || matchLine || matchWholeMr) {
        matchingIndices.push(i);
      }
    }

    if (matchingIndices.length === 0) {
      return NextResponse.json(
        { error: `MR ${mrId} tidak ditemukan atau baris item tidak cocok.` },
        { status: 404 }
      );
    }

    if (
      isFieldEditRequest &&
      matchingIndices.length !== 1
    ) {
      return NextResponse.json(
        {
          error:
            "Edit item harus menunjuk tepat satu baris MR. Periksa rowNumber atau mr_line_id.",
        },
        { status: 409 }
      );
    }

    const nextStatus = body?.status ? normKey(body.status) : "";

    const nextApprover =
      body?.approver_id !== undefined
        ? safeStr(body.approver_id).trim()
        : undefined;

    for (const idx of matchingIndices) {
      const rowNumber = idx + 1;
      const cur = mrRows[idx] ?? [];

      const curStatus = normalizeMrStatus(
        safeStr(cur[7]) || "PENDING_REVIEW"
      );

      const statusToSave = nextStatus || curStatus;

      const submittedAtToSave =
        safeStr(cur[13]).trim() ||
        (statusToSave !== "DRAFT" ? new Date().toISOString() : "");

      const revisionReason = safeStr(body?.revision_reason).trim();

      if (curStatus !== "DRAFT" && isFieldEditRequest) {
        if (!body?.allow_revision || revisionReason.length < 5) {
          return NextResponse.json(
            {
              error: `MR ${mrId} berstatus ${curStatus}. Edit item wajib menyertakan allow_revision: true dan revision_reason (min. 5 karakter).`,
            },
            { status: 409 }
          );
        }

        if (
          ["ORDERED", "RECEIVED", "CLOSED"].includes(curStatus)
        ) {
          return NextResponse.json(
            {
              error: `MR ${mrId} sudah ${curStatus}; perubahan qty/item harus lewat revisi PO/addendum.`,
            },
            { status: 409 }
          );
        }
      }

      const baseNote =
        body?.catatan !== undefined
          ? safeStr(body.catatan).trim()
          : safeStr(cur[11]).trim();

      const actorName = safeStr(
        body?.actor || body?.requester || "user"
      ).trim();

      const finalNote =
        curStatus !== "DRAFT" &&
        isFieldEditRequest &&
        revisionReason
          ? `${baseNote} [REV ${formatYmd()} by ${actorName}: ${revisionReason}]`.trim()
          : baseNote;

      const updated = [
        safeStr(cur[0]).trim(), // A mr_id

        body?.tanggal !== undefined
          ? safeStr(body.tanggal).trim()
          : safeStr(cur[1]).trim(), // B tanggal

        body?.project_id !== undefined
          ? safeStr(body.project_id).trim()
          : safeStr(cur[2]).trim(), // C project_id

        body?.nama_item !== undefined
          ? safeStr(body.nama_item).trim()
          : safeStr(cur[3]).trim(), // D nama_item

        body?.qty !== undefined
          ? toNum(body.qty, toNum(cur[4], 0))
          : safeStr(cur[4]).trim(), // E qty

        body?.satuan !== undefined
          ? safeStr(body.satuan).trim().toUpperCase()
          : safeStr(cur[5]).trim(), // F satuan

        body?.prioritas !== undefined
          ? normKey(body.prioritas)
          : safeStr(cur[6]).trim(), // G prioritas

        statusToSave, // H status

        body?.requester !== undefined
          ? safeStr(body.requester).trim()
          : safeStr(cur[8]).trim(), // I requester

        body?.tgl_dibutuhkan !== undefined
          ? safeStr(body.tgl_dibutuhkan).trim()
          : safeStr(cur[9]).trim(), // J tgl_dibutuhkan

        body?.file_url !== undefined
          ? safeStr(body.file_url).trim()
          : safeStr(cur[10]).trim(), // K file_url

        finalNote, // L catatan

        nextApprover !== undefined
          ? nextApprover
          : safeStr(cur[12]).trim(), // M approver_id

        submittedAtToSave, // N submitted_at

        body?.kode_item !== undefined
          ? safeStr(body.kode_item).trim()
          : safeStr(cur[14]).trim(), // O kode_item

        safeStr(cur[15]).trim() || buildMrLineId(mrId, idx), // P mr_line_id

        body?.spesifikasi !== undefined
          ? safeStr(body.spesifikasi).trim()
          : safeStr(cur[16]).trim(), // Q spesifikasi
      ];

      await sheets.spreadsheets.values.update({
        spreadsheetId: SHEET_ID,
        range: `${TAB_MR}!A${rowNumber}:Q${rowNumber}`,
        valueInputOption: "USER_ENTERED",
        requestBody: { values: [updated] },
      });
    }

    return NextResponse.json({
      ok: true,
      mr_id: mrId,
      updated_rows: matchingIndices.length,
      status: nextStatus || undefined,
    });
  } catch (err) {
    console.error("MR PATCH ERROR:", err);

    return NextResponse.json(
      { error: "Gagal mengupdate Material Request." },
      { status: 500 }
    );
  }
}
