export const OFFICIAL_ORDERED_PO_STATUSES = new Set([
  "ISSUED",
  "ACKNOWLEDGED",
  "PARTIALLY_RECEIVED",
  "RECEIVED",
  "CLOSED",
]);

export const INACTIVE_OR_DRAFT_PO_STATUSES = new Set([
  "DRAFT",
  "PENDING_APPROVAL",
  "SUBMITTED",
  "PROCESSING",
  "INCOMPLETE_ITEMS",
  "DUPLICATE_CONFLICT",
  "CANCELLED",
  "REJECTED",
]);

export const ACTIVE_PO_STATUSES_FOR_QUEUE = new Set([
  "DRAFT",
  "PENDING_APPROVAL",
  "SUBMITTED",
  "APPROVED",
  "ISSUED",
  "ACKNOWLEDGED",
  "PARTIALLY_RECEIVED",
]);

export const ALLOWED_MR_STATUSES_FOR_NEW_PO = new Set([
  "APPROVED",
  "PARTIALLY_ORDERED",
]);

export const VALID_TAX_MODES = new Set([
  "EXCLUDE_PPN",
  "INCLUDE_PPN",
  "NON_PKP",
] as const);

export type WorkflowTaxMode = "EXCLUDE_PPN" | "INCLUDE_PPN" | "NON_PKP";

export const ALLOWED_PO_TRANSITIONS: Record<string, string[]> = {
  DRAFT: ["PENDING_APPROVAL", "CANCELLED"],
  PENDING_APPROVAL: ["APPROVED", "DRAFT", "CANCELLED", "REJECTED"],
  SUBMITTED: ["APPROVED", "DRAFT", "CANCELLED", "REJECTED"],
  APPROVED: ["ISSUED", "CANCELLED"],
  ISSUED: [
    "ACKNOWLEDGED",
    "PARTIALLY_RECEIVED",
    "RECEIVED",
    "CLOSED",
    "CANCELLED",
  ],
  ACKNOWLEDGED: ["PARTIALLY_RECEIVED", "RECEIVED", "CLOSED"],
  PARTIALLY_RECEIVED: ["RECEIVED", "CLOSED"],
  RECEIVED: ["CLOSED"],
  CLOSED: [],
  CANCELLED: [],
  REJECTED: [],
};

export function safeStr(v: unknown): string {
  return typeof v === "string" ? v.trim() : v == null ? "" : String(v).trim();
}

export function normKey(v: unknown): string {
  return safeStr(v).toUpperCase();
}

export function normItemText(v: unknown): string {
  return safeStr(v)
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function parseTaxMode(v: unknown): WorkflowTaxMode | null {
  const key = normKey(v);
  if (key === "EXCLUDE_PPN" || key === "INCLUDE_PPN" || key === "NON_PKP") {
    return key;
  }
  return null;
}

/**
 * Parser angka aman untuk format Indonesia (1.250,50 / 1.250) dan internasional (1,250.50 / 1250.5).
 */
export function toNum(v: unknown, fallback = 0): number {
  if (typeof v === "number") {
    return Number.isFinite(v) ? v : fallback;
  }

  let raw = safeStr(v).replace(/[^\d.,-]/g, "");
  if (!raw) return fallback;

  const hasComma = raw.includes(",");
  const hasDot = raw.includes(".");

  if (hasComma && hasDot) {
    // Jika koma muncul setelah titik -> format ID (1.250,50)
    if (raw.lastIndexOf(",") > raw.lastIndexOf(".")) {
      raw = raw.replace(/\./g, "").replace(",", ".");
    } else {
      // Format EN (1,250.50)
      raw = raw.replace(/,/g, "");
    }
  } else if (hasComma) {
    const parts = raw.split(",");
    if (parts.length === 2 && parts[1].length <= 2) {
      raw = raw.replace(",", ".");
    } else {
      raw = raw.replace(/,/g, "");
    }
  } else if (hasDot) {
    const parts = raw.split(".");
    // Pola ribuan Indonesia: mis. "1.250" atau "12.500.000"
    const isThousandsPattern =
      parts.length > 2 ||
      (parts.length === 2 &&
        parts[0].replace("-", "").length >= 1 &&
        parts[1].length === 3);
    if (isThousandsPattern) {
      raw = raw.replace(/\./g, "");
    }
  }

  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

export function isOfficialOrderedPoStatus(status: unknown): boolean {
  return OFFICIAL_ORDERED_PO_STATUSES.has(normKey(status));
}

export function isInactiveOrDraftPoStatus(status: unknown): boolean {
  const s = normKey(status);
  return !s || INACTIVE_OR_DRAFT_PO_STATUSES.has(s);
}

export function isAllowedMrStatusForNewPo(status: unknown): boolean {
  return ALLOWED_MR_STATUSES_FOR_NEW_PO.has(normKey(status));
}

export function buildMrLineKey(mrId: unknown, lineId: unknown): string {
  const mr = normKey(mrId);
  const line = normKey(lineId);
  return mr && line ? `${mr}::${line}` : "";
}

export function buildMrItemFallbackKey(
  mrId: unknown,
  kodeItem: unknown,
  namaItem: unknown
): string {
  const mr = normKey(mrId);
  const item = normKey(kodeItem) || normItemText(namaItem);
  return mr && item ? `${mr}::ITEM::${item}` : "";
}

export function computeNextMrStatus(
  currentMrStatus: string,
  qtyMr: number,
  orderedQty: number
): string {
  const current = normKey(currentMrStatus);
  if (!["APPROVED", "PARTIALLY_ORDERED", "ORDERED"].includes(current)) {
    return current;
  }

  if (qtyMr <= 0) return current;
  if (orderedQty >= qtyMr - 1e-9) return "ORDERED";
  if (orderedQty > 1e-9) return "PARTIALLY_ORDERED";
  return "APPROVED";
}

export function formatStampWib(date = new Date()): string {
  return date
    .toLocaleString("sv-SE", {
      timeZone: "Asia/Jakarta",
    })
    .slice(0, 16);
}

export function hasVerifiedReceiptInLog(logRow: string[]): boolean {
  const receivedDate = safeStr(logRow?.[7]);
  const receivedQty = toNum(logRow?.[8], 0);
  const statusText = normKey(logRow?.[9]);

  if (receivedDate || receivedQty > 0) return true;
  if (
    statusText.includes("CANCELLED") ||
    statusText.includes("BATAL")
  ) {
    return false;
  }

  return (
    statusText.includes("RECEIVED") ||
    statusText.includes("DITERIMA") ||
    statusText.includes("PARTIAL") ||
    statusText.includes("SELESAI")
  );
}

export type OrderedQtyAccumulator = {
  byLine: Map<string, number>;
  byFallback: Map<string, number>;
};

export function accumulateOfficialOrderedQty(
  poStatusByNumber: Map<string, string>,
  poItemRows: string[][]
): OrderedQtyAccumulator {
  const byLine = new Map<string, number>();
  const byFallback = new Map<string, number>();

  for (const r of poItemRows.slice(1)) {
    const noPoKey = normKey(r?.[0]);
    if (!noPoKey) continue;

    const poStatus = poStatusByNumber.get(noPoKey) || "";
    if (!isOfficialOrderedPoStatus(poStatus)) {
      continue;
    }

    const mrId = safeStr(r?.[2]);
    const kodeItem = safeStr(r?.[3]);
    const namaItem = safeStr(r?.[4]);
    const qtyPo = Math.max(0, toNum(r?.[8], 0));
    const lineId = safeStr(r?.[13]);

    if (!mrId || qtyPo <= 0) continue;

    const lineKey = buildMrLineKey(mrId, lineId);
    if (lineKey) {
      byLine.set(lineKey, (byLine.get(lineKey) ?? 0) + qtyPo);
    } else {
      const fallbackKey = buildMrItemFallbackKey(mrId, kodeItem, namaItem);
      if (fallbackKey) {
        byFallback.set(
          fallbackKey,
          (byFallback.get(fallbackKey) ?? 0) + qtyPo
        );
      }
    }
  }

  return { byLine, byFallback };
}
