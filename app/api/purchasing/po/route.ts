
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
const PO_ITEMS_TAB = (process.env.GS_TAB_PO_ITEMS || "PO_ITEMS").trim();
const MR_TAB = (process.env.GS_TAB_MR || "MATERIAL_REQUESTS").trim();
const VENDOR_TAB = (process.env.GS_TAB_VENDOR || "MASTER_VENDOR").trim();
const ITEM_TAB = (process.env.GS_TAB_ITEM || "MASTER_ITEM").trim();
const LOG_TAB = (process.env.GS_TAB_LOGISTIK || "LOGISTIK").trim();
const PROJECTS_TAB = (process.env.GS_TAB_PROJECTS || "PROJECTS").trim();

type PoItemPayload = {
  mr_id?: string;
  mr_line_id?: string;
  mrRowNumber?: number;
  kode_item?: string;
  nama_item?: string;
  spesifikasi?: string;
  satuan?: string;
  qty_mr?: number;
  qty_sisa?: number;
  qty_po?: number;
  harga_satuan?: number;
  diskon_rp?: number;
  tax_mode?: TaxMode;
};

type PoItemRecord = {
  no_po: string;
  line_no: number;
  mr_id: string;
  mr_line_id: string;
  kode_item: string;
  nama_item: string;
  spesifikasi: string;
  satuan: string;
  qty_mr: number;
  qty_po: number;
  harga_satuan: number;
  diskon_rp: number;
  tax_mode: string;
  created_at: string;
};

type MrLineRecord = {
  rowNumber: number;
  mr_id: string;
  mr_line_id: string;
  project_id: string;
  nama_item: string;
  kode_item: string;
  spesifikasi: string;
  satuan: string;
  qty_mr: number;
  status: string;
};

function safeStr(v: unknown): string {
  return typeof v === "string" ? v.trim() : v == null ? "" : String(v).trim();
}

function normKey(v: unknown): string {
  return safeStr(v).toUpperCase();
}

function normItemText(v: unknown): string {
  return safeStr(v)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function toNum(v: unknown, fallback = 0): number {
  if (typeof v === "number") {
    return Number.isFinite(v) ? v : fallback;
  }

  const raw = safeStr(v).replace(/[^\d.,-]/g, "");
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

function mrLineKey(mrId: unknown, lineId: unknown): string {
  const mr = normKey(mrId);
  const line = normKey(lineId);

  return mr && line ? `${mr}::${line}` : "";
}

function mrItemKey(
  mrId: unknown,
  kodeItem: unknown,
  namaItem: unknown
): string {
  const mr = normKey(mrId);
  const item = normKey(kodeItem) || normItemText(namaItem);

  return mr && item ? `${mr}::ITEM::${item}` : "";
}

function isInactivePoStatus(status: unknown): boolean {
  return [
    "CANCELLED",
    "REJECTED",
    "INCOMPLETE_ITEMS",
  ].includes(normKey(status));
}

async function readSheetValues(
  sheets: ReturnType<typeof getSheets>,
  spreadsheetId: string,
  range: string,
  options?: { allowMissingTab?: boolean }
): Promise<string[][]> {
  try {
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    });

    return (res.data.values ?? []) as string[][];
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    const lower = msg.toLowerCase();

    if (
      options?.allowMissingTab &&
      (lower.includes("unable to parse range") ||
        lower.includes("not found"))
    ) {
      return [];
    }

    throw new Error(`Gagal membaca range ${range}: ${msg}`);
  }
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

    if (Number.isInteger(n) && n > maxSeq) {
      maxSeq = n;
    }
  }

  return `${prefix}${String(maxSeq + 1).padStart(3, "0")}`;
}

function buildMrLines(mrRows: string[][]): MrLineRecord[] {
  return mrRows.slice(1).map((r, idx) => ({
    rowNumber: idx + 2,
    mr_id: safeStr(r?.[0]),
    mr_line_id: safeStr(r?.[15]),
    project_id: safeStr(r?.[2]),
    nama_item: safeStr(r?.[3]),
    qty_mr: Math.max(0, toNum(r?.[4], 0)),
    satuan: safeStr(r?.[5]),
    status: normKey(r?.[7]),
    kode_item: safeStr(r?.[14]),
    spesifikasi: safeStr(r?.[16]),
  })).filter((r) => r.mr_id && r.nama_item);
}

function resolveMrLine(
  item: PoItemPayload,
  defaultMrId: string,
  mrLines: MrLineRecord[]
): MrLineRecord | null {
  const requestedMrId = normKey(item.mr_id || defaultMrId);
  const requestedLineId = normKey(item.mr_line_id);
  const requestedRowNumber = Math.trunc(toNum(item.mrRowNumber, 0));
  const requestedCode = normKey(item.kode_item);
  const requestedName = normItemText(item.nama_item);

  const candidates = mrLines.filter(
    (line) => normKey(line.mr_id) === requestedMrId
  );

  if (requestedLineId) {
    const matches = candidates.filter(
      (line) => normKey(line.mr_line_id) === requestedLineId
    );

    return matches.length === 1 ? matches[0] : null;
  }

  if (requestedRowNumber > 1) {
    const matches = candidates.filter(
      (line) => line.rowNumber === requestedRowNumber
    );

    return matches.length === 1 ? matches[0] : null;
  }

  // Legacy fallback: hanya boleh jika item dapat diidentifikasi
  // secara unik di dalam MR tersebut.
  const matches = candidates.filter((line) => {
    if (requestedCode && normKey(line.kode_item) === requestedCode) {
      return true;
    }

    return (
      !requestedCode &&
      requestedName &&
      normItemText(line.nama_item) === requestedName
    );
  });

  return matches.length === 1 ? matches[0] : null;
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

    const [
      mrRows,
      vendorRows,
      itemRows,
      logRows,
      poRows,
      poItemRows,
      projectRows,
    ] = await Promise.all([
      readSheetValues(sheets, SHEET_ID, `${MR_TAB}!A1:Q3000`),
      readSheetValues(sheets, SHEET_ID, `${VENDOR_TAB}!A1:Q500`),
      readSheetValues(sheets, SHEET_ID, `${ITEM_TAB}!A1:R2000`, {
        allowMissingTab: true,
      }),
      readSheetValues(sheets, SHEET_ID, `${LOG_TAB}!A1:K2000`),
      readSheetValues(sheets, SHEET_ID, `${PO_TAB}!A1:R2000`),
      readSheetValues(sheets, SHEET_ID, `${PO_ITEMS_TAB}!A1:N8000`, {
        allowMissingTab: true,
      }),
      readSheetValues(sheets, SHEET_ID, `${PROJECTS_TAB}!A1:F500`, {
        allowMissingTab: true,
      }),
    ]);

    const projectNameMap = new Map<string, string>();

    const projects = projectRows
      .slice(1)
      .map((r) => {
        const project_id = safeStr(r?.[0]);
        const nama_proyek = safeStr(r?.[1]);

        if (project_id && nama_proyek) {
          projectNameMap.set(normKey(project_id), nama_proyek);
        }

        return { project_id, nama_proyek };
      })
      .filter((p) => p.project_id);

    const itemCodeByName = new Map<string, string>();

    for (const r of itemRows.slice(1)) {
      const kode = safeStr(r?.[0]);
      const namaNorm = normItemText(r?.[1]);

      if (kode && namaNorm && !itemCodeByName.has(namaNorm)) {
        itemCodeByName.set(namaNorm, kode);
      }
    }

    const vendors = vendorRows
      .slice(1)
      .map((r) => {
        const alamatUtama = safeStr(r?.[6]);
        const kota = safeStr(r?.[7]);

        return {
          vendor_id: safeStr(r?.[0]),
          nama_vendor: safeStr(r?.[1]),
          kategori: safeStr(r?.[2]),
          alamat:
            alamatUtama && kota
              ? `${alamatUtama}, ${kota}`
              : alamatUtama || kota,
          top_hari: safeStr(r?.[14]),
          status: safeStr(r?.[15]) || "ACTIVE",
        };
      })
      .filter((v) => v.vendor_id && v.nama_vendor);

    const poStatusByNumber = new Map<string, string>();

    for (const r of poRows.slice(1)) {
      const noPoKey = normKey(r?.[0]);

      if (noPoKey) {
        poStatusByNumber.set(
          noPoKey,
          normKey(r?.[14]) || "DRAFT"
        );
      }
    }

    const logsByNoPo = new Map<
      string,
      Array<{
        rowNumber: number;
        log_id: string;
        mr_id: string;
        no_po: string;
        vendor_id: string;
        status_terima: string;
      }>
    >();

    for (const [idx, r] of logRows.slice(1).entries()) {
      const no_po = safeStr(r?.[3]);
      const noPoKey = normKey(no_po);

      if (!noPoKey) continue;

      const list = logsByNoPo.get(noPoKey) ?? [];

      list.push({
        rowNumber: idx + 2,
        log_id: safeStr(r?.[0]),
        mr_id: safeStr(r?.[1]),
        no_po,
        vendor_id: safeStr(r?.[5]),
        status_terima: safeStr(r?.[9]),
      });

      logsByNoPo.set(noPoKey, list);
    }

    const poItemsByNoPo = new Map<string, PoItemRecord[]>();

    const orderedQtyByMrLine = new Map<string, number>();
    const orderedQtyByMrItem = new Map<string, number>();

    for (const r of poItemRows.slice(1)) {
      const no_po = safeStr(r?.[0]);
      const noPoKey = normKey(no_po);
      const poStatus = poStatusByNumber.get(noPoKey) || "";

      const mr_id = safeStr(r?.[2]);
      const mr_line_id = safeStr(r?.[13]);
      const nama_item = safeStr(r?.[4]);

      const kode_item =
        safeStr(r?.[3]) ||
        itemCodeByName.get(normItemText(nama_item)) ||
        "";

      const qty_po = Math.max(0, toNum(r?.[8], 0));
      const tax_mode = safeStr(r?.[11]) || "EXCLUDE_PPN";

      if (noPoKey) {
        const arr = poItemsByNoPo.get(noPoKey) ?? [];

        arr.push({
          no_po,
          line_no: toNum(r?.[1], arr.length + 1),
          mr_id,
          mr_line_id,
          kode_item,
          nama_item,
          spesifikasi: safeStr(r?.[5]),
          satuan: safeStr(r?.[6]),
          qty_mr: toNum(r?.[7], 0),
          qty_po,
          harga_satuan: toNum(r?.[9], 0),
          diskon_rp: toNum(r?.[10], 0),
          tax_mode,
          created_at: safeStr(r?.[12]),
        });

        poItemsByNoPo.set(noPoKey, arr);
      }

      if (
        !mr_id ||
        qty_po <= 0 ||
        isInactivePoStatus(poStatus)
      ) {
        continue;
      }

      const lineKey = mrLineKey(mr_id, mr_line_id);

      if (lineKey) {
        orderedQtyByMrLine.set(
          lineKey,
          (orderedQtyByMrLine.get(lineKey) ?? 0) + qty_po
        );
      } else {
        const fallbackKey = mrItemKey(
          mr_id,
          kode_item,
          nama_item
        );

        if (fallbackKey) {
          orderedQtyByMrItem.set(
            fallbackKey,
            (orderedQtyByMrItem.get(fallbackKey) ?? 0) + qty_po
          );
        }
      }
    }

    const poRegister = poRows
      .slice(1)
      .map((r, idx) => {
        const no_po = safeStr(r?.[0]);
        const noPoKey = normKey(no_po);
        const mr_id = safeStr(r?.[2]);
        const project_id = safeStr(r?.[3]);

        const nama_proyek =
          projectNameMap.get(normKey(project_id)) || "";

        const status_po = normKey(r?.[14]) || "DRAFT";
        const poLogs = logsByNoPo.get(noPoKey) ?? [];
        const matchedLog = poLogs[0];
        const items = poItemsByNoPo.get(noPoKey) ?? [];

        const total_qty_items =
          items.length > 0
            ? items.reduce((acc, it) => acc + it.qty_po, 0)
            : toNum(r?.[6], 0);

        const total_po = toNum(r?.[12], 0);

        const is_incomplete =
          status_po === "INCOMPLETE_ITEMS" ||
          (status_po !== "DRAFT" &&
            items.length === 0 &&
            total_po === 0);

        const revision_no =
          Math.max(
            0,
            (safeStr(r?.[17]).match(/\[REV#(\d+)/g) ?? []).length
          ) || 0;

        return {
          rowNumber: idx + 2,
          no_po,
          pr_id: safeStr(r?.[1]),
          mr_id,
          project_id,
          nama_proyek,
          vendor_id: safeStr(r?.[4]),
          kode_item: safeStr(r?.[5]) || items[0]?.kode_item || "",
          qty_po: total_qty_items,
          items_count: items.length,
          items,
          harga_satuan: toNum(r?.[7], 0),
          diskon: toNum(r?.[8], 0),
          dpp: toNum(r?.[9], 0),
          ppn_11: toNum(r?.[10], 0),
          ongkir: toNum(r?.[11], 0),
          total_po,
          tgl_kirim_est: safeStr(r?.[13]),
          status_po,
          revision_no,
          is_incomplete,
          file_url: safeStr(r?.[15]),
          created_at: safeStr(r?.[16]),
          audit_log: safeStr(r?.[17]),
          linked_log_id: matchedLog?.log_id || "",
          status_terima: matchedLog?.status_terima || "",
        };
      })
      .filter((p) => p.no_po || p.mr_id);

    const posByMr = new Map<string, Array<(typeof poRegister)[number]>>();

    for (const p of poRegister) {
      const mk = normKey(p.mr_id);

      if (!mk) continue;

      const arr = posByMr.get(mk) ?? [];
      arr.push(p);
      posByMr.set(mk, arr);
    }

    const mrItems = mrRows
      .slice(1)
      .map((r, idx) => {
        const mr_id = safeStr(r?.[0]);
        const mk = normKey(mr_id);

        const project_id = safeStr(r?.[2]);
        const nama_proyek =
          projectNameMap.get(normKey(project_id)) || "";

        const nama_item = safeStr(r?.[3]);
        const mr_line_id = safeStr(r?.[15]);
        const spesifikasi = safeStr(r?.[16]);

        const kode_item =
          safeStr(r?.[14]) ||
          itemCodeByName.get(normItemText(nama_item)) ||
          "";

        const qty_mr = toNum(r?.[4], 0);
        const lineKey = mrLineKey(mr_id, mr_line_id);
        const fallbackKey = mrItemKey(
          mr_id,
          kode_item,
          nama_item
        );

        const qty_ordered = lineKey
          ? orderedQtyByMrLine.get(lineKey) ??
            orderedQtyByMrItem.get(fallbackKey) ??
            0
          : orderedQtyByMrItem.get(fallbackKey) ?? 0;

        const qty_sisa = Math.max(0, qty_mr - qty_ordered);
        const linkedPos = posByMr.get(mk) ?? [];
        const firstPo = linkedPos[0];

        const firstLog = firstPo
          ? logsByNoPo.get(normKey(firstPo.no_po))?.[0]
          : undefined;

        return {
          rowNumber: idx + 2,
          mr_id,
          mr_line_id,
          tanggal: safeStr(r?.[1]),
          project_id,
          nama_proyek,
          nama_item,
          spesifikasi,
          kode_item,
          qty: String(qty_mr),
          qty_mr,
          qty_ordered,
          qty_sisa,
          satuan: safeStr(r?.[5]),
          prioritas: safeStr(r?.[6]),
          status_mr: normKey(r?.[7]) || "PENDING_REVIEW",
          linked_pos: linkedPos.map((p) => ({
            no_po: p.no_po,
            status_po: p.status_po,
            qty_po: p.qty_po,
          })),
          linked_no_po: linkedPos
            .map((p) => p.no_po)
            .filter(Boolean)
            .join(", "),
          linked_vendor_id: firstPo?.vendor_id || "",
          linked_log_id: firstLog?.log_id || "",
          status_terima: firstLog?.status_terima || "",
          status_po: firstPo?.status_po || "",
        };
      })
      .filter((m) => m.mr_id || m.nama_item);

    const approvedReadyMrCount = mrItems.filter(
      (m) =>
        ["APPROVED", "PARTIALLY_ORDERED"].includes(m.status_mr) &&
        m.qty_sisa > 0
    ).length;

    const issuedStatuses = [
      "ISSUED",
      "ACKNOWLEDGED",
      "PARTIALLY_RECEIVED",
      "RECEIVED",
      "CLOSED",
    ];

    const summary = {
      mr_ready_po: approvedReadyMrCount,

      po_draft: poRegister.filter(
        (p) => p.status_po === "DRAFT"
      ).length,

      po_pending_approval: poRegister.filter((p) =>
        ["PENDING_APPROVAL", "SUBMITTED"].includes(p.status_po)
      ).length,

      po_issued: poRegister.filter((p) =>
        issuedStatuses.includes(p.status_po)
      ).length,

      po_in_process: poRegister.filter((p) =>
        [
          "DRAFT",
          "PENDING_APPROVAL",
          "SUBMITTED",
          "APPROVED",
          "ISSUED",
          "ACKNOWLEDGED",
          "PARTIALLY_RECEIVED",
        ].includes(p.status_po)
      ).length,

      po_incomplete: poRegister.filter(
        (p) => p.is_incomplete
      ).length,

      total_po_value: poRegister
        .filter((p) => !isInactivePoStatus(p.status_po))
        .reduce((acc, p) => acc + (p.total_po || 0), 0),

      total_po_issued_value: poRegister
        .filter((p) => issuedStatuses.includes(p.status_po))
        .reduce((acc, p) => acc + (p.total_po || 0), 0),

      po_not_fully_received: poRegister.filter((p) =>
        [
          "ISSUED",
          "ACKNOWLEDGED",
          "PARTIALLY_RECEIVED",
        ].includes(p.status_po)
      ).length,

      active_vendors: vendors.filter((v) =>
        canIssuePoFromVendor(v.status)
      ).length,
    };

    return NextResponse.json({
      tab_po: PO_TAB,
      summary,
      projects,
      projectNameMap: Object.fromEntries(projectNameMap),
      mrItems,
      vendors,
      poList: [...poRegister].reverse(),
    });
  } catch (err) {
    console.error("PO GET ERROR:", err);

    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal memuat data PO.",
      },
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

    const body = await req.json().catch(() => null);

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Payload JSON tidak valid." },
        { status: 400 }
      );
    }

    const mr_id = safeStr(body.mr_id);
    const project_id = safeStr(body.project_id);
    const vendor_id = safeStr(body.vendor_id);
    const requestId = safeStr(body.request_id);
    const actor = safeStr(
      body.prepared_by || body.actor || "system"
    );

    if (!mr_id || !project_id || !vendor_id) {
      return NextResponse.json(
        {
          error: "mr_id, project_id, dan vendor_id wajib diisi.",
        },
        { status: 400 }
      );
    }

    const requestedAction = normKey(
      body.action || body.status_po || "DRAFT"
    );

    const status_po =
      requestedAction === "SUBMIT_APPROVAL" ||
      requestedAction === "PENDING_APPROVAL"
        ? "PENDING_APPROVAL"
        : "DRAFT";

    const rawItems: PoItemPayload[] =
      Array.isArray(body.items) && body.items.length > 0
        ? body.items
        : [
            {
              mr_id,
              mr_line_id: safeStr(body.mr_line_id),
              mrRowNumber: toNum(body.mrRowNumber, 0),
              kode_item: safeStr(body.kode_item),
              nama_item: safeStr(body.nama_item) || mr_id,
              qty_po: toNum(body.qty_po ?? body.qty, 0),
              harga_satuan: toNum(body.harga_satuan, 0),
              diskon_rp: roundRp(toNum(body.diskon, 0)),
              tax_mode:
                normKey(body.tax_mode) === "INCLUDE_PPN" ||
                normKey(body.tax_mode) === "NON_PKP"
                  ? (normKey(body.tax_mode) as TaxMode)
                  : body.kena_ppn === false
                    ? "NON_PKP"
                    : "EXCLUDE_PPN",
            },
          ];

    if (rawItems.length === 0) {
      return NextResponse.json(
        { error: "Minimal satu item PO wajib diisi." },
        { status: 400 }
      );
    }

    for (let i = 0; i < rawItems.length; i++) {
      const it = rawItems[i];

      const qty = toNum(it.qty_po, 0);
      const price = toNum(it.harga_satuan, 0);
      const disc = toNum(it.diskon_rp, 0);

      const gross = qty * price;

      if (qty <= 0) {
        return NextResponse.json(
          {
            error: `Item #${i + 1}: Qty PO harus lebih dari 0.`,
          },
          { status: 400 }
        );
      }

      if (price < 0 || disc < 0) {
        return NextResponse.json(
          {
            error: `Item #${i + 1}: Harga satuan dan diskon tidak boleh negatif.`,
          },
          { status: 400 }
        );
      }

      if (disc > gross + 1e-6) {
        return NextResponse.json(
          {
            error: `Item #${i + 1}: Diskon melebihi nilai bruto.`,
          },
          { status: 400 }
        );
      }
    }

    const allowZeroPrice = body.allowZeroPrice === true;
    const zeroPriceReason = safeStr(body.zeroPriceReason);

    const hasZeroPrice = rawItems.some(
      (it) => toNum(it.harga_satuan, 0) <= 0
    );

    if (
      status_po === "PENDING_APPROVAL" &&
      hasZeroPrice &&
      (!allowZeroPrice || zeroPriceReason.length < 5)
    ) {
      return NextResponse.json(
        {
          error:
            "Harga satuan masih Rp0. Isi harga sebelum submit approval, atau aktifkan allowZeroPrice dengan alasan minimal 5 karakter.",
        },
        { status: 400 }
      );
    }

    const ongkirRaw = toNum(body.ongkir, 0);

    if (ongkirRaw < 0) {
      return NextResponse.json(
        {
          error: "Ongkir tidak boleh bernilai negatif.",
        },
        { status: 400 }
      );
    }

    const sheets = getSheets();

    const [mrRows, vendorRows, poRows, poItemRows] =
      await Promise.all([
        readSheetValues(
          sheets,
          SHEET_ID,
          `${MR_TAB}!A1:Q3000`
        ),
        readSheetValues(
          sheets,
          SHEET_ID,
          `${VENDOR_TAB}!A1:Q500`
        ),
        readSheetValues(
          sheets,
          SHEET_ID,
          `${PO_TAB}!A1:R2000`
        ),
        readSheetValues(
          sheets,
          SHEET_ID,
          `${PO_ITEMS_TAB}!A1:N8000`,
          { allowMissingTab: true }
        ),
      ]);

    // Idempotency: mencegah request yang sama membuat PO baru.
    if (requestId) {
      const marker = `[REQ:${requestId}]`;

      const dupIdx = poRows
        .slice(1)
        .findIndex((r) => safeStr(r?.[17]).includes(marker));

      if (dupIdx !== -1) {
        const dup = poRows[dupIdx + 1] ?? [];

        return NextResponse.json(
          {
            ok: true,
            deduplicated: true,
            no_po: safeStr(dup[0]),
            status_po: normKey(dup[14]) || "DRAFT",
          },
          { status: 200 }
        );
      }
    }

    const vendorRow = vendorRows
      .slice(1)
      .find(
        (r) => normKey(r?.[0]) === normKey(vendor_id)
      );

    if (!vendorRow) {
      return NextResponse.json(
        {
          error: `Vendor ${vendor_id} tidak ditemukan di ${VENDOR_TAB}.`,
        },
        { status: 400 }
      );
    }

    const vendorStatus =
      safeStr(vendorRow?.[15]) || "ACTIVE";

    if (!canIssuePoFromVendor(vendorStatus)) {
      return NextResponse.json(
        {
          error: `Vendor ${vendor_id} berstatus ${vendorStatus} dan belum diizinkan untuk PO.`,
        },
        { status: 400 }
      );
    }

    const mrLines = buildMrLines(mrRows);

    const resolvedItems: Array<{
      payload: PoItemPayload;
      mrLine: MrLineRecord;
      qty_po: number;
    }> = [];

    for (let i = 0; i < rawItems.length; i++) {
      const item = rawItems[i];

      const itemMrId = safeStr(item.mr_id) || mr_id;

      const mrLine = resolveMrLine(
        item,
        itemMrId,
        mrLines
      );

      if (!mrLine) {
        return NextResponse.json(
          {
            error:
              `Item #${i + 1}: Baris MR tidak dapat diidentifikasi secara unik. ` +
              "Kirim mr_line_id atau mrRowNumber yang sesuai.",
          },
          { status: 400 }
        );
      }

      if (normKey(mrLine.project_id) !== normKey(project_id)) {
        return NextResponse.json(
          {
            error: `Item #${i + 1}: Project MR tidak sesuai dengan project PO.`,
          },
          { status: 400 }
        );
      }

      if (
        ![
          "APPROVED",
          "ORDERED",
          "PARTIALLY_ORDERED",
        ].includes(mrLine.status)
      ) {
        return NextResponse.json(
          {
            error:
              `MR ${mrLine.mr_id} / ${mrLine.nama_item} berstatus ` +
              `${mrLine.status || "KOSONG"}. Item belum dapat dibuatkan PO.`,
          },
          { status: 400 }
        );
      }

      if (toNum(item.qty_po, 0) <= 0) {
        return NextResponse.json(
          {
            error: `Item #${i + 1}: Qty PO harus lebih dari 0.`,
          },
          { status: 400 }
        );
      }

      resolvedItems.push({
        payload: item,
        mrLine,
        qty_po: toNum(item.qty_po, 0),
      });
    }

    // Baca status PO dari header sebagai dasar menghitung
    // kuantitas yang telah dipesan sebelumnya.
    const poStatusByNumber = new Map<string, string>();

    for (const r of poRows.slice(1)) {
      const noPoKey = normKey(r?.[0]);

      if (!noPoKey) continue;

      poStatusByNumber.set(
        noPoKey,
        normKey(r?.[14]) || "DRAFT"
      );
    }

    const existingOrderedByLine = new Map<string, number>();
    const existingOrderedByFallback = new Map<string, number>();

    for (const r of poItemRows.slice(1)) {
      const itemPoNumber = normKey(r?.[0]);

      if (!itemPoNumber) continue;

      const poStatus = poStatusByNumber.get(itemPoNumber) || "";

      if (isInactivePoStatus(poStatus)) continue;

      const itemMrId = safeStr(r?.[2]);
      const lineId = safeStr(r?.[13]);
      const kodeItem = safeStr(r?.[3]);
      const namaItem = safeStr(r?.[4]);
      const qtyPo = Math.max(0, toNum(r?.[8], 0));

      if (!itemMrId || qtyPo <= 0) continue;

      const lineKey = mrLineKey(itemMrId, lineId);

      if (lineKey) {
        existingOrderedByLine.set(
          lineKey,
          (existingOrderedByLine.get(lineKey) ?? 0) + qtyPo
        );
      } else {
        const fallbackKey = mrItemKey(
          itemMrId,
          kodeItem,
          namaItem
        );

        if (fallbackKey) {
          existingOrderedByFallback.set(
            fallbackKey,
            (existingOrderedByFallback.get(fallbackKey) ?? 0) +
              qtyPo
          );
        }
      }
    }

    // Akumulasi kuantitas permintaan berdasarkan baris MR.
    const requestedQtyByLine = new Map<
      string,
      {
        mrLine: MrLineRecord;
        qty: number;
      }
    >();

    for (const item of resolvedItems) {
      const lineKey = mrLineKey(
        item.mrLine.mr_id,
        item.mrLine.mr_line_id
      );

      if (!lineKey) {
        return NextResponse.json(
          {
            error:
              `MR ${item.mrLine.mr_id} / ${item.mrLine.nama_item} ` +
              "belum memiliki mr_line_id. Lengkapi identitas baris MR sebelum membuat PO.",
          },
          { status: 400 }
        );
      }

      const current = requestedQtyByLine.get(lineKey) ?? {
        mrLine: item.mrLine,
        qty: 0,
      };

      current.qty += item.qty_po;

      requestedQtyByLine.set(lineKey, current);
    }

    const overOrderAuthorized =
      body.overOrderAuthorized === true;

    const overOrderReason = safeStr(body.overOrderReason);

    for (const [lineKey, request] of requestedQtyByLine) {
      const mrQty = request.mrLine.qty_mr;

      const alreadyOrdered =
        (existingOrderedByLine.get(lineKey) ?? 0) +
        (existingOrderedByFallback.get(
          mrItemKey(
            request.mrLine.mr_id,
            request.mrLine.kode_item,
            request.mrLine.nama_item
          )
        ) ?? 0);

      const serverRemaining = Math.max(
        0,
        mrQty - alreadyOrdered
      );

      if (request.qty > serverRemaining + 1e-9) {
        if (
          !overOrderAuthorized ||
          overOrderReason.length < 5
        ) {
          return NextResponse.json(
            {
              error:
                `Qty PO untuk ${request.mrLine.mr_id} / ` +
                `${request.mrLine.nama_item} (${request.qty}) ` +
                `melebihi sisa MR di server (${serverRemaining}).`,
              mr_id: request.mrLine.mr_id,
              mr_line_id: request.mrLine.mr_line_id,
              qty_mr: mrQty,
              qty_already_ordered: alreadyOrdered,
              qty_remaining: serverRemaining,
            },
            { status: 400 }
          );
        }
      }
    }

    const existingPoNos = poRows
      .slice(1)
      .map((r) => safeStr(r?.[0]))
      .filter(Boolean);

    const no_po =
      safeStr(body.no_po) ||
      buildDefaultPoNumber(project_id, existingPoNos);

    const duplicatePo = poRows
      .slice(1)
      .some(
        (r) => normKey(r?.[0]) === normKey(no_po)
      );

    if (duplicatePo) {
      return NextResponse.json(
        {
          error:
            `Nomor PO ${no_po} sudah terdaftar. ` +
            "Gunakan nomor PO lain atau ajukan revisi resmi.",
        },
        { status: 409 }
      );
    }

    const pr_id = safeStr(body.pr_id);

    const kode_item =
      safeStr(body.kode_item) ||
      safeStr(rawItems[0]?.kode_item);

    const ongkir_input = roundRp(ongkirRaw);

    const lineInputs = resolvedItems.map(
      ({ payload: item, mrLine }) => {
        const qty = toNum(item.qty_po, 0);
        const price = toNum(item.harga_satuan, 0);
        const discRp = roundRp(toNum(item.diskon_rp, 0));

        const gross = Math.max(
          0,
          roundRp(qty * price)
        );

        const diskon_persen =
          gross > 0
            ? Math.min(100, (discRp / gross) * 100)
            : 0;

        return {
          mr_id: mrLine.mr_id,
          item_code:
            safeStr(item.kode_item) || mrLine.kode_item,
          nama_item:
            safeStr(item.nama_item) || mrLine.nama_item,
          qty,
          harga_satuan: price,
          diskon_persen,
          tax_mode:
            (item.tax_mode ?? "EXCLUDE_PPN") as TaxMode,
          ppn_rate: EFFECTIVE_PPN_RATE,
        };
      }
    );

    const totalsCalc = calculatePoTotals(
      lineInputs,
      ongkir_input
    );

    const qty_po_total = lineInputs.reduce(
      (acc, line) => acc + line.qty,
      0
    );

    const avg_harga_satuan =
      qty_po_total > 0
        ? roundRp(
            totalsCalc.subtotal_kotor / qty_po_total
          )
        : 0;

    const tgl_kirim_est = safeStr(
      body.tgl_kirim_est ?? body.tgl_kirim
    );

    const file_url = safeStr(body.file_url);
    const created_at = new Date().toISOString();

    const auditParts = [
      `[CREATED ${status_po} by ${actor} @ ${created_at.slice(0, 16)}]`,
    ];

    if (requestId) {
      auditParts.push(`[REQ:${requestId}]`);
    }

    if (hasZeroPrice && allowZeroPrice) {
      auditParts.push(
        `[ZERO_PRICE_OVERRIDE: ${zeroPriceReason}]`
      );
    }

    if (overOrderAuthorized && overOrderReason) {
      auditParts.push(
        `[OVER_ORDER_OVERRIDE: ${overOrderReason}]`
      );
    }

    const auditLog = auditParts.join(" ");

    const poRowValues = [
      no_po,
      pr_id,
      mr_id,
      project_id,
      vendor_id,
      kode_item,
      qty_po_total,
      avg_harga_satuan,
      totalsCalc.total_diskon,
      totalsCalc.dpp,
      totalsCalc.ppn,
      totalsCalc.ongkir,
      totalsCalc.grand_total,
      tgl_kirim_est,
      "PROCESSING",
      file_url,
      created_at,
      auditLog,
    ];

    // Tahap 1: Simpan header PO.
    await sheets.spreadsheets.values.append({
      spreadsheetId: SHEET_ID,
      range: `${PO_TAB}!A:R`,
      valueInputOption: "USER_ENTERED",
      insertDataOption: "INSERT_ROWS",
      requestBody: {
        values: [poRowValues],
      },
    });

    // Tahap 2: Simpan detail PO sampai kolom N.
    const itemRows = resolvedItems.map(
      ({ payload: item, mrLine }, i) => [
        no_po,
        i + 1,
        mrLine.mr_id,
        safeStr(item.kode_item) || mrLine.kode_item,
        safeStr(item.nama_item) || mrLine.nama_item,
        safeStr(item.spesifikasi) || mrLine.spesifikasi,
        safeStr(item.satuan) || mrLine.satuan,
        mrLine.qty_mr,
        toNum(item.qty_po, 0),
        toNum(item.harga_satuan, 0),
        roundRp(toNum(item.diskon_rp, 0)),
        item.tax_mode ?? "EXCLUDE_PPN",
        created_at,
        mrLine.mr_line_id,
      ]
    );

    let itemsSaved = false;

    try {
      const appendItemsRes =
        await sheets.spreadsheets.values.append({
          spreadsheetId: SHEET_ID,
          range: `${PO_ITEMS_TAB}!A:N`,
          valueInputOption: "USER_ENTERED",
          insertDataOption: "INSERT_ROWS",
          requestBody: {
            values: itemRows,
          },
        });

      itemsSaved =
        (appendItemsRes.data.updates?.updatedRows ?? 0) ===
        itemRows.length;
    } catch (itemErr) {
      console.error("PO_ITEMS APPEND ERROR:", itemErr);
    }

    // Tahap 3: Periksa kembali header PO.
    const latestPoRows = await readSheetValues(
      sheets,
      SHEET_ID,
      `${PO_TAB}!A1:R2000`
    );

    const targetPoIdx = latestPoRows.findIndex(
      (r, idx) =>
        idx > 0 &&
        normKey(r?.[0]) === normKey(no_po)
    );

    const targetPoRowNumber =
      targetPoIdx >= 1 ? targetPoIdx + 1 : null;

    if (!itemsSaved) {
      if (targetPoRowNumber) {
        await sheets.spreadsheets.values.update({
          spreadsheetId: SHEET_ID,
          range: `${PO_TAB}!O${targetPoRowNumber}`,
          valueInputOption: "USER_ENTERED",
          requestBody: {
            values: [["INCOMPLETE_ITEMS"]],
          },
        });
      }

      return NextResponse.json(
        {
          error:
            `Header PO ${no_po} tersimpan, tetapi gagal ` +
            `menyimpan rincian ke ${PO_ITEMS_TAB}. ` +
            "Status ditandai INCOMPLETE_ITEMS.",
          no_po,
          status_po: "INCOMPLETE_ITEMS",
        },
        { status: 500 }
      );
    }

    if (!targetPoRowNumber) {
      return NextResponse.json(
        {
          error:
            `Detail PO ${no_po} tersimpan, tetapi header PO tidak ditemukan saat verifikasi. Perlu pemeriksaan manual.`,
          no_po,
          status_po: "PROCESSING",
        },
        { status: 500 }
      );
    }

    // Tahap 4: Aktifkan status akhir sesuai permintaan.
    await sheets.spreadsheets.values.update({
      spreadsheetId: SHEET_ID,
      range: `${PO_TAB}!O${targetPoRowNumber}`,
      valueInputOption: "USER_ENTERED",
      requestBody: {
        values: [[status_po]],
      },
    });

    return NextResponse.json(
      {
        ok: true,
        tab_po: PO_TAB,
        no_po,
        status_po,
        mr_id,
        vendor_id,
        items_count: rawItems.length,
        totals: {
          diskon: totalsCalc.total_diskon,
          dpp: totalsCalc.dpp,
          ppn_11: totalsCalc.ppn,
          ongkir: totalsCalc.ongkir,
          total_po: totalsCalc.grand_total,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("PO POST ERROR:", err);

    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal menyimpan PO.",
      },
      { status: 500 }
    );
  }
}
