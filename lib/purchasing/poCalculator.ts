import { EFFECTIVE_PPN_RATE } from "@/lib/purchasing/itemMasterRules";

export type TaxMode = "EXCLUDE_PPN" | "INCLUDE_PPN" | "NON_PKP";

export interface PoLineInput {
  mr_id?: string;
  item_code?: string;
  nama_item: string;
  qty: number;
  satuan?: string;
  harga_satuan: number;
  diskon_persen?: number;
  tax_mode?: TaxMode;
  /** Default mengikuti EFFECTIVE_PPN_RATE (0.11 untuk 11%). */
  ppn_rate?: number;
  /** Opsional estimasi PPh (mis. 0.02 untuk PPh 23). Dihitung dari DPP. */
  pph_rate?: number;
}

export interface PoLineResult {
  qty: number;
  subtotal_kotor: number;
  total_diskon: number;
  dpp: number;
  ppn: number;
  line_total: number;
  estimasi_pph: number;
}

export interface PoTotals {
  subtotal_kotor: number;
  total_diskon: number;
  dpp: number;
  ppn: number;
  ongkir: number;
  estimasi_pph: number;
  /** DPP + PPN + Ongkir. Ongkir diasumsikan tidak kena PPN. */
  grand_total: number;
  /** Grand Total - estimasi PPh (untuk info AP). */
  net_bayar_estimasi: number;
}

export function roundRp(n: number): number {
  if (!Number.isFinite(n)) return 0;
  const r = Math.round(n);
  return r === 0 ? 0 : r;
}

export function calculatePoLine(line: PoLineInput): PoLineResult {
  const qty = Math.max(0, Number(line.qty) || 0);
  const rawPrice = Math.max(0, Number(line.harga_satuan) || 0);
  const discPct = Math.min(100, Math.max(0, Number(line.diskon_persen) || 0));
  const mode: TaxMode = line.tax_mode ?? "EXCLUDE_PPN";
  const ppnRate = Math.max(0, Number(line.ppn_rate ?? EFFECTIVE_PPN_RATE));
  const pphRate = Math.max(0, Number(line.pph_rate ?? 0));

  const subtotal_kotor = roundRp(qty * rawPrice);
  const total_diskon = roundRp(subtotal_kotor * (discPct / 100));
  const afterDisc = Math.max(0, subtotal_kotor - total_diskon);

  let dpp = afterDisc;
  let ppn = 0;

  if (mode === "INCLUDE_PPN" && ppnRate > 0) {
    dpp = roundRp(afterDisc / (1 + ppnRate));
    ppn = roundRp(afterDisc - dpp);
  } else if (mode === "EXCLUDE_PPN" && ppnRate > 0) {
    dpp = afterDisc;
    ppn = roundRp(dpp * ppnRate);
  } else if (mode === "NON_PKP") {
    dpp = afterDisc;
    ppn = 0;
  }

  const line_total = roundRp(dpp + ppn);
  const estimasi_pph = roundRp(dpp * pphRate);

  return {
    qty,
    subtotal_kotor,
    total_diskon,
    dpp,
    ppn,
    line_total,
    estimasi_pph,
  };
}

export function calculatePoTotals(
  lines: PoLineInput[],
  ongkirInput = 0
): PoTotals {
  const ongkir = Math.max(0, roundRp(Number(ongkirInput) || 0));

  let subtotal_kotor = 0;
  let total_diskon = 0;
  let dpp = 0;
  let ppn = 0;
  let estimasi_pph = 0;

  for (const line of lines) {
    const c = calculatePoLine(line);
    subtotal_kotor += c.subtotal_kotor;
    total_diskon += c.total_diskon;
    dpp += c.dpp;
    ppn += c.ppn;
    estimasi_pph += c.estimasi_pph;
  }

  subtotal_kotor = roundRp(subtotal_kotor);
  total_diskon = roundRp(total_diskon);
  dpp = roundRp(dpp);
  ppn = roundRp(ppn);
  estimasi_pph = roundRp(estimasi_pph);

  const grand_total = roundRp(dpp + ppn + ongkir);
  const net_bayar_estimasi = roundRp(grand_total - estimasi_pph);

  return {
    subtotal_kotor,
    total_diskon,
    dpp,
    ppn,
    ongkir,
    estimasi_pph,
    grand_total,
    net_bayar_estimasi,
  };
}

/**
 * Cek apakah vendor boleh dipakai untuk terbit PO.
 * Hanya status ACTIVE atau VERIFIED yang diizinkan.
 * PENDING_VERIFY / INACTIVE / BLACKLIST / kosong → false.
 */
export function canIssuePoFromVendor(vendorStatus?: string): boolean {
  const s = String(vendorStatus ?? "").trim().toUpperCase();
  return s === "ACTIVE" || s === "VERIFIED";
}
