import { EFFECTIVE_PPN_RATE } from "@/lib/purchasing/itemMasterRules";

export type TaxMode = "EXCLUDE_PPN" | "INCLUDE_PPN" | "NON_PKP";

export type PoLineInput = {
  id: string;
  mr_id: string;
  mr_line_id: string;
  mrRowNumber?: number;
  kode_item: string;
  nama_item: string;
  spesifikasi: string;
  satuan: string;
  qty_mr: number;
  qty_sisa: number;
  qty_po: number;
  harga_satuan: number;
  diskon_rp: number;
  tax_mode: TaxMode;
};

export function calcPoMulti(lines: PoLineInput[], ongkirRaw: number) {
  const rate = Math.max(0, EFFECTIVE_PPN_RATE);
  let subtotal = 0;
  let diskonTotal = 0;
  let dppTotal = 0;
  let ppnTotal = 0;
  let hasOverOrder = false;

  const computedLines = lines.map((line) => {
    const qty = Math.max(0, Number(line.qty_po) || 0);
    const price = Math.max(0, Number(line.harga_satuan) || 0);
    const gross = Math.round(qty * price);
    const disc = Math.max(
      0,
      Math.min(Math.round(Number(line.diskon_rp) || 0), gross)
    );
    const afterDisc = Math.max(0, gross - disc);

    let dpp = afterDisc;
    let ppn = 0;
    if (line.tax_mode === "INCLUDE_PPN" && rate > 0) {
      dpp = Math.round(afterDisc / (1 + rate));
      ppn = Math.round(afterDisc - dpp);
    } else if (line.tax_mode === "EXCLUDE_PPN" && rate > 0) {
      dpp = afterDisc;
      ppn = Math.round(dpp * rate);
    }

    const isOver = Boolean(line.mr_id) && qty > line.qty_sisa + 1e-9;
    if (isOver) hasOverOrder = true;

    subtotal += gross;
    diskonTotal += disc;
    dppTotal += dpp;
    ppnTotal += ppn;

    return {
      ...line,
      gross,
      disc,
      dpp,
      ppn,
      subtotalLine: dpp + ppn,
      isOver,
    };
  });

  const ongkir = Math.max(0, Math.round(Number(ongkirRaw) || 0));
  return {
    lines: computedLines,
    subtotal,
    diskonTotal,
    dppTotal,
    ppnTotal,
    ongkir,
    grandTotal: dppTotal + ppnTotal + ongkir,
    hasOverOrder,
  };
}
