import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sheets, SHEET_ID } from "@/lib/googleSheets";
import {
  buildItemMasterCode,
  calculateEffectivePpnPrice,
  CATEGORY_COA_RECOMMENDATION,
  EFFECTIVE_PPN_RATE,
  ITEM_CATEGORIES,
  ITEM_STATUSES,
  ITEM_TYPES,
  recommendItemClassification,
  type ItemCategory,
  type ItemStatus,
  type ItemType,
} from "@/lib/purchasing/itemMasterRules";

const CreateItemMasterSchema = z.object({
  namaItem: z.string().trim().min(1, "Nama item wajib diisi"),
  jenisItem: z.enum(ITEM_TYPES as [ItemType, ...ItemType[]]).optional(),
  kategori: z.enum(ITEM_CATEGORIES as [ItemCategory, ...ItemCategory[]]).optional(),
  spesifikasi: z.string().trim().min(1, "Spesifikasi / deskripsi teknis wajib diisi"),
  brand: z.string().trim().optional().default(""),
  satuanUtama: z.string().trim().min(1, "Satuan utama wajib diisi"),
  satuanPembelian: z.string().trim().optional().default(""),
  estimasiHargaStandar: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().nonnegative().nullable().optional().default(null)
  ),
  estimasiHargaIncludePpn: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().nonnegative().nullable().optional().default(null)
  ),
  ppnEfektifPersen: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? EFFECTIVE_PPN_RATE * 100 : Number(v)),
    z.number().min(0).max(100).optional().default(EFFECTIVE_PPN_RATE * 100)
  ),
  perlakuanHarga: z
    .enum(["EXCLUDE_PPN", "INCLUDE_PPN"])
    .optional()
    .default("EXCLUDE_PPN"),
  catatanHarga: z.string().trim().optional().default(""),
  costCodeDefault: z.string().trim().optional().default(""),
  coaMapping: z.string().trim().optional(),
  statusItem: z
    .enum(ITEM_STATUSES as [ItemStatus, ...ItemStatus[]])
    .default("Pending Review"),
});

const TAB_NAME = process.env.GS_TAB_ITEM_MASTER || "Item_Master";

async function getNextSequence(tabName: string): Promise<number> {
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID,
    range: `${tabName}!A2:A`,
  });

  const rows = res.data.values ?? [];
  let maxSeq = 0;

  for (const row of rows) {
    const code = String(row?.[0] ?? "");
    const match = code.match(/(\d{4})$/);
    if (match) {
      const n = Number(match[1]);
      if (n > maxSeq) maxSeq = n;
    }
  }

  return maxSeq + 1;
}

export async function POST(req: NextRequest) {
  try {
    if (!SHEET_ID) {
      return NextResponse.json({ error: "GS_SHEET_ID belum diset" }, { status: 500 });
    }

    const body = await req.json();
    const parsed = CreateItemMasterSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data tidak valid", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const rec = recommendItemClassification(d.namaItem, d.spesifikasi);

    const jenisItem = d.jenisItem ?? rec.jenisItem;
    const kategori = d.kategori ?? rec.kategori;
    const coaMapping = d.coaMapping || CATEGORY_COA_RECOMMENDATION[kategori];
    const validasiFinance = "PENDING_FINANCE_CHECK";

    // Hitung ulang di server agar angka DPP & Include PPN selalu konsisten
    const priceCalc = calculateEffectivePpnPrice(
      d.estimasiHargaStandar,
      "EXCLUDE_PPN",
      (d.ppnEfektifPersen ?? EFFECTIVE_PPN_RATE * 100) / 100
    );

    const seq = await getNextSequence(TAB_NAME);
    const now = new Date();
    const kodeItem = buildItemMasterCode(jenisItem, seq, now);

    const row = [
      kodeItem, // A: Kode Item (Auto)
      d.namaItem, // B: Nama Item
      jenisItem, // C: Jenis Item
      kategori, // D: Kategori
      d.spesifikasi, // E: Spesifikasi / Deskripsi Teknis
      d.brand, // F: Brand / Merek
      d.satuanUtama, // G: Satuan Utama
      d.satuanPembelian || d.satuanUtama, // H: Satuan Pembelian
      priceCalc.hargaDasar ?? "", // I: Harga Sebelum PPN (DPP)
      priceCalc.ppn ?? "", // J: PPN Efektif (Rp)
      priceCalc.totalIncludePpn ?? "", // K: Harga Termasuk PPN
      d.perlakuanHarga, // L: Perlakuan Harga Input
      d.catatanHarga, // M: Catatan Harga
      d.costCodeDefault, // N: Cost Code Default
      coaMapping, // O: COA Mapping (Rekomendasi Sistem)
      validasiFinance, // P: Validasi Finance
      d.statusItem, // Q: Status Item
      now.toISOString(), // R: Created At
    ];

    const res = await sheets.spreadsheets.values.append({
      spreadsheetId: SHEET_ID,
      range: `${TAB_NAME}!A:R`,
      valueInputOption: "USER_ENTERED",
      insertDataOption: "INSERT_ROWS",
      requestBody: { values: [row] },
    });

    return NextResponse.json(
      {
        ok: true,
        kodeItem,
        jenisItem,
        kategori,
        coaMapping,
        validasiFinance,
        statusItem: d.statusItem,
        hargaDasar: priceCalc.hargaDasar,
        ppn: priceCalc.ppn,
        totalIncludePpn: priceCalc.totalIncludePpn,
        updatedRange: res.data.updates?.updatedRange ?? null,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/purchasing/items error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan Item Master ke Google Sheets" },
      { status: 500 }
    );
  }
}
