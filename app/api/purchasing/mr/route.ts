import { NextRequest, NextResponse } from "next/server";
import { getSheets, SHEET_ID } from "@/lib/googleSheets";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TAB_MR = (process.env.GS_TAB_MR || "MATERIAL_REQUESTS").trim();
const TAB_PO = (process.env.GS_TAB_PO || "PO_REGISTER").trim();
const TAB_LOGISTIK = (process.env.GS_TAB_LOGISTIK || "LOGISTIK").trim();
const TAB_PROJECTS = (process.env.GS_TAB_PROJECTS || "PROJECTS").trim();
const TAB_PROJECTS_FALLBACK = "MASTER_PROYEK";

function safeStr(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

function toNum(v: unknown, fallback = 0): number {
  if (typeof v === "number") return Number.isFinite(v) ? v : fallback;
  const cleaned = safeStr(v).replace(/[^\d.,-]/g, "").replace(",", ".");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : fallback;
}

function normKey(v: unknown): string {
  return safeStr(v).trim().toUpperCase();
}

function formatYmd(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function calcAgingHours(dateStr: string): number | null {
  const s = dateStr.trim();
  if (!s) return null;
  const ms = Date.parse(s);
  if (!Number.isFinite(ms)) return null;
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

async function safeGetValues(
  sheets: ReturnType<typeof getSheets>,
  spreadsheetId: string,
  range: string
): Promise<string[][]> {
  try {
    const res = await sheets.spreadsheets.values.get({ spreadsheetId, range });
    return (res.data.values ?? []) as string[][];
  } catch {
    return [];
  }
}

export async function GET(req: NextRequest) {
  try {
    if (!SHEET_ID) {
      return NextResponse.json({ error: "GS_SHEET_ID belum diatur." }, { status: 500 });
    }

    const { searchParams } = new URL(req.url);
    const projectFilter = normKey(searchParams.get("project_id") || "");
    const statusFilter = normKey(searchParams.get("status") || "");
    const mrIdFilter = normKey(searchParams.get("mr_id") || "");

    const sheets = getSheets();
    const [mrRows, poRows, logRows, projRowsPrimary] = await Promise.all([
      safeGetValues(sheets, SHEET_ID, `${TAB_MR}!A1:P2000`),
      safeGetValues(sheets, SHEET_ID, `${TAB_PO}!A1:Q2000`),
      safeGetValues(sheets, SHEET_ID, `${TAB_LOGISTIK}!A1:K2000`),
      safeGetValues(sheets, SHEET_ID, `${TAB_PROJECTS}!A1:E200`),
    ]);

    const projRows =
      projRowsPrimary.length > 1
        ? projRowsPrimary
        : await safeGetValues(sheets, SHEET_ID, `${TAB_PROJECTS_FALLBACK}!A1:E200`);

    // 1. Map PO_REGISTER by mr_id (A=no_po, C=mr_id, G=qty_po)
    const poByMr = new Map<string, { no_po_list: string[]; qty_ordered: number }>();
    for (let i = 1; i < poRows.length; i++) {
      const r = poRows[i] ?? [];
      const noPo = safeStr(r[0]).trim();
      const mrIdKey = normKey(r[2]);
      const qtyPo = toNum(r[6], 0);
      if (!mrIdKey) continue;
      const cur = poByMr.get(mrIdKey) ?? { no_po_list: [], qty_ordered: 0 };
      if (noPo && !cur.no_po_list.includes(noPo)) cur.no_po_list.push(noPo);
      cur.qty_ordered += qtyPo;
      poByMr.set(mrIdKey, cur);
    }

    // 2. Map LOGISTIK by mr_id (B=mr_id, D=no_po, I=qty_terima, J=status_terima)
    const logByMr = new Map<
      string,
      { no_po: string; qty_received: number; status_terima: string }
    >();
    for (let i = 1; i < logRows.length; i++) {
      const r = logRows[i] ?? [];
      const mrIdKey = normKey(r[1]);
      if (!mrIdKey) continue;
      const prev = logByMr.get(mrIdKey);
      const noPo = safeStr(r[3]).trim();
      const qtyTerima = toNum(r[8], 0);
      const statusTerima = safeStr(r[9]).trim();
      logByMr.set(mrIdKey, {
        no_po: noPo || prev?.no_po || "",
        qty_received: (prev?.qty_received ?? 0) + qtyTerima,
        status_terima: statusTerima || prev?.status_terima || "",
      });
    }

    // 3. Project lookup
    const projectSet = new Set<string>();
    const projectNames: Record<string, string> = {};
    for (let i = 1; i < projRows.length; i++) {
      const r = projRows[i] ?? [];
      const code = safeStr(r[0]).trim();
      const name = safeStr(r[1]).trim();
      if (code) {
        projectSet.add(code);
        if (name) projectNames[code] = name;
      }
    }

    // 4. Build MR list with fulfillment & aging
    const todayYmd = formatYmd();
    const allItems = [];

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
      const satuan = safeStr(r[5]).trim() || "UNIT";
      const prioritas = safeStr(r[6]).trim() || "NORMAL";
      const rawStatus = safeStr(r[7]).trim() || "PENDING";
      const canonicalStatus = normalizeMrStatus(rawStatus);
      const requester = safeStr(r[8]).trim();
      const tglDibutuhkan = safeStr(r[9]).trim();
      const fileUrl = safeStr(r[10]).trim();
      const catatan = safeStr(r[11]).trim();

      const poInfo = poByMr.get(mrKey);
      const logInfo = logByMr.get(mrKey);

      const qtyOrdered = poInfo?.qty_ordered ?? 0;
      const qtyReceived = logInfo?.qty_received ?? 0;
      const qtyOutstanding = Math.max(0, qtyNum - qtyReceived);

      const noPoCombined =
        poInfo?.no_po_list.join(", ") || logInfo?.no_po || "";

      // Fulfillment status
      let fulfillmentStatus: "OPEN" | "PARTIAL" | "COMPLETE" = "OPEN";
      if (qtyNum > 0 && qtyReceived >= qtyNum) {
        fulfillmentStatus = "COMPLETE";
      } else if (canonicalStatus === "RECEIVED") {
        fulfillmentStatus = "COMPLETE";
      } else if (qtyReceived > 0 || (qtyOrdered > 0 && qtyOrdered < qtyNum)) {
        fulfillmentStatus = "PARTIAL";
      } else if (qtyOrdered >= qtyNum && qtyNum > 0) {
        fulfillmentStatus = "PARTIAL";
      }

      // Auto-detect derived display status for partial cases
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

      const agingHours = calcAgingHours(tanggal);
      const isTerminal = ["RECEIVED", "REJECTED", "CANCELLED", "CLOSED"].includes(
        effectiveStatus
      );
      const isStalled = !isTerminal && agingHours != null && agingHours >= 48;
      const isOverdue =
        !isTerminal &&
        Boolean(tglDibutuhkan) &&
        tglDibutuhkan < todayYmd &&
        fulfillmentStatus !== "COMPLETE";

      const sourceType = catatan.toLowerCase().includes("backfill")
        ? "BACKFILL"
        : "OPERATIONAL";

      allItems.push({
        rowNumber: i + 1,
        mr_id: mrId,
        tanggal,
        project_id: projectId,
        project_name: projectNames[projectId] || "",
        nama_item: namaItem,
        qty: String(qtyNum || safeStr(r[4]).trim()),
        qty_requested: qtyNum,
        qty_ordered: qtyOrdered,
        qty_received: qtyReceived,
        qty_outstanding: qtyOutstanding,
        fulfillment_status: fulfillmentStatus,
        satuan,
        prioritas,
        status: rawStatus,
        status_baku: effectiveStatus,
        requester: requester || "",
        approver: "Approver belum ditetapkan",
        tgl_dibutuhkan: tglDibutuhkan,
        aging_hours: agingHours,
        aging_label: formatAgingLabel(agingHours),
        is_stalled: isStalled,
        is_overdue: isOverdue,
        source_type: sourceType,
        file_url: fileUrl,
        catatan,
        no_po: noPoCombined,
        status_terima: logInfo?.status_terima || "",
      });
    }

    // 5. Apply filters (mendukung deep link ?status=PENDING&mr_id=...)
    const items = allItems.filter((item) => {
      if (projectFilter && projectFilter !== "ALL" && normKey(item.project_id) !== projectFilter) {
        return false;
      }
      if (statusFilter && statusFilter !== "ALL") {
        const matchRaw = normKey(item.status) === statusFilter;
        const matchBaku = normKey(item.status_baku) === statusFilter;
        const matchPendingAlias =
          statusFilter === "PENDING" && item.status_baku === "PENDING_REVIEW";
        if (!matchRaw && !matchBaku && !matchPendingAlias) return false;
      }
      if (mrIdFilter && !normKey(item.mr_id).includes(mrIdFilter)) {
        return false;
      }
      return true;
    });

    // 6. Summary counters (konsisten dengan data aktual)
    const summary = {
      total: allItems.length,
      pending_review: allItems.filter((x) => x.status_baku === "PENDING_REVIEW").length,
      approved: allItems.filter((x) => x.status_baku === "APPROVED").length,
      po_issued: allItems.filter((x) =>
        ["ORDERED", "PARTIALLY_ORDERED", "PARTIALLY_RECEIVED"].includes(x.status_baku)
      ).length,
      received: allItems.filter((x) => x.status_baku === "RECEIVED").length,
      rejected: allItems.filter((x) => x.status_baku === "REJECTED").length,
      overdue: allItems.filter((x) => x.is_overdue).length,
      stalled: allItems.filter((x) => x.is_stalled).length,
      partial: allItems.filter((x) => x.fulfillment_status === "PARTIAL").length,
    };

    const projects = Array.from(projectSet).sort((a, b) => a.localeCompare(b, "id"));

    return NextResponse.json({
      items,
      summary,
      projects,
      projectNames,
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

export async function POST(req: NextRequest) {
  try {
    if (!SHEET_ID) {
      return NextResponse.json({ error: "GS_SHEET_ID belum diatur." }, { status: 500 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
    }

    const tanggal = safeStr(body.tanggal).trim() || formatYmd();
    const projectId = safeStr(body.project_id).trim();
    const namaItem = safeStr(body.nama_item).trim();
    const qtyNum = Number(body.qty);
    const satuan = safeStr(body.satuan).trim() || "UNIT";
    const prioritas = safeStr(body.prioritas).trim().toUpperCase() || "NORMAL";
    const requester = safeStr(body.requester).trim();
    const tglDibutuhkan = safeStr(body.tgl_dibutuhkan).trim();
    const fileUrl = safeStr(body.file_url).trim();
    const catatan = safeStr(body.catatan).trim();

    if (!projectId || !namaItem) {
      return NextResponse.json(
        { error: "Kode proyek dan nama item wajib diisi." },
        { status: 400 }
      );
    }
    if (!requester) {
      return NextResponse.json(
        { error: "Nama requester wajib diisi untuk akuntabilitas." },
        { status: 400 }
      );
    }
    if (!Number.isFinite(qtyNum) || qtyNum <= 0) {
      return NextResponse.json(
        { error: "Qty harus berupa angka lebih dari 0." },
        { status: 400 }
      );
    }

    const sheets = getSheets();
    const existingIds = await safeGetValues(sheets, SHEET_ID, `${TAB_MR}!A2:A2000`);
    const mrId = buildNextMrId(
      existingIds.map((r) => r?.[0] ?? ""),
      tanggal
    );

    const status = "PENDING_REVIEW";
    const rowValues = [
      mrId,
      tanggal,
      projectId,
      namaItem,
      qtyNum,
      satuan,
      prioritas,
      status,
      requester,
      tglDibutuhkan,
      fileUrl,
      catatan,
    ];

    await sheets.spreadsheets.values.append({
      spreadsheetId: SHEET_ID,
      range: `${TAB_MR}!A:L`,
      valueInputOption: "USER_ENTERED",
      insertDataOption: "INSERT_ROWS",
      requestBody: { values: [rowValues] },
    });

    return NextResponse.json(
      {
        ok: true,
        mr_id: mrId,
        item: {
          mr_id: mrId,
          tanggal,
          project_id: projectId,
          nama_item: namaItem,
          qty: String(qtyNum),
          satuan,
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
