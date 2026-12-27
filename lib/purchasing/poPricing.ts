import { EFFECTIVE_PPN_RATE } from "@/lib/purchasing/itemMasterRules";
import type { TaxMode } from "@/lib/purchasing/poMultiCalc";

export type { TaxMode };

export interface PoPricingLineInput {
  mr_id?: string;
  mr_line_id?: string;
  item_code?: string;
  nama_item: string;
  qty: number;
  satuan?: string;
  harga_satuan: number;
  diskon_persen?: number;
  tax_mode?: TaxMode;
  ppn_rate?: number;
  pph_rate?: number;
}

export function roundRp(n: number): number {
  if (!Number.isFinite(n)) return 0;
  const r = Math.round(n);
  return r === 0 ? 0 : r;
}

export function canIssuePoFromVendor(vendorStatus?: string): boolean {
  const s = String(vendorStatus ?? "").trim().toUpperCase();
  if (!s) return false;
  if (
    s.includes("BLACKLIST") ||
    s.includes("BLOCK") ||
    s.includes("INACTIVE") ||
    s.includes("NONAKTIF") ||
    s.includes("SUSPEND")
  ) {
    return false;
  }
  return s === "ACTIVE" || s === "VERIFIED" || s === "AKTIF";
}

export function calculatePoTotals(lines: PoPricingLineInput[], ongkirInput = 0) {
  const ongkir = Math.max(0, roundRp(Number(ongkirInput) || 0));

  let subtotal_kotor = 0;
  let total_diskon = 0;
  let dpp = 0;
  let ppn = 0;
  let estimasi_pph = 0;

  for (const line of lines) {
    const qty = Math.max(0, Number(line.qty) || 0);
    const rawPrice = Math.max(0, Number(line.harga_satuan) || 0);
    const discPct = Math.min(100, Math.max(0, Number(line.diskon_persen) || 0));
    const mode: TaxMode = line.tax_mode ?? "EXCLUDE_PPN";
    const ppnRate = Math.max(0, Number(line.ppn_rate ?? EFFECTIVE_PPN_RATE));
    const pphRate = Math.max(0, Number(line.pph_rate ?? 0));

    const gross = roundRp(qty * rawPrice);
    const disc = roundRp(gross * (discPct / 100));
    const afterDisc = Math.max(0, gross - disc);

    let lineDpp = afterDisc;
    let linePpn = 0;

    if (mode === "INCLUDE_PPN" && ppnRate > 0) {
      lineDpp = roundRp(afterDisc / (1 + ppnRate));
      linePpn = roundRp(afterDisc - lineDpp);
    } else if (mode === "EXCLUDE_PPN" && ppnRate > 0) {
      lineDpp = afterDisc;
      linePpn = roundRp(lineDpp * ppnRate);
    }

    subtotal_kotor += gross;
    total_diskon += disc;
    dpp += lineDpp;
    ppn += linePpn;
    estimasi_pph += roundRp(lineDpp * pphRate);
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
