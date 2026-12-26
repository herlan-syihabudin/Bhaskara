export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSheets, SHEET_ID } from "@/lib/googleSheets";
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

const TAB_NAME = process.env.GS_TAB_MASTER_ITEM || "MASTER_ITEM";

const FINANCE_VALIDATIONS = [
  "PENDING_FINANCE_CHECK",
  "APPROVED",
  "REJECTED",
  "REVISION_REQUIRED",
] as const;

type FinanceValidation = (typeof FINANCE_VALIDATIONS)[number];

const CreateItemMasterSchema = z.object({
  namaItem: z.string().trim().min(1, "Nama item wajib diisi"),
  jenisItem: z.enum(ITEM_TYPES as [ItemType, ...ItemType[]]).optional(),
  kategori: z
    .enum(ITEM_CATEGORIES as [ItemCategory, ...ItemCategory[]])
    .optional(),
  spesifikasi: z
    .string()
    .trim()
    .min(1, "Spesifikasi / deskripsi teknis wajib diisi"),
  brand: z.string().trim().optional().default(""),
  satuanUtama: z.string().trim().min(1, "Satuan utama wajib diisi"),
  satuanPembelian: z.string().trim().optional().default(""),
  estimasiHargaStandar: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().nonnegative().finite().nullable().optional().default(null)
  ),
  estimasiHargaIncludePpn: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().nonnegative().finite().nullable().optional().default(null)
  ),
  ppnEfektifPersen: z.preprocess(
    (v) =>
      v === "" || v === null || v === undefined
        ? EFFECTIVE_PPN_RATE * 100
        : Number(v),
    z.number().min(0).max(100).optional().default(EFFECTIVE_PPN_RATE * 100)
  ),
  perlakuanHarga: z
    .enum(["EXCLUDE_PPN", "INCLUDE_PPN"])
    .optional()
    .default("EXCLUDE_PPN"),
  catatanHarga: z.string().trim().optional().default(""),
  costCodeDefault: z.string().trim().optional().default(""),
  coaMapping: z.string().trim().optional(),
});

const PatchItemSchema = z.object({
  kodeItem: z.string().trim().min(1, "Kode_Item wajib diisi"),
  statusItem: z.enum(ITEM_STATUSES as [ItemStatus, ...ItemStatus[]]).optional(),
  validasiFinance: z.enum(FINANCE_VALIDATIONS).optional(),
  coaMapping: z.string().trim().min(1).optional(),
  catatanHarga: z.string().trim().optional(),
});

function safeStr(v: unknown): string {
  return v == null ? "" : String(v).trim();
}

function safeNumber(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function normKey(v: unknown): string {
  return safeStr(v)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function isFinanceValidation(v: string): v is FinanceValidation {
  return (FINANCE_VALIDATIONS as readonly string[]).includes(v);
}

function nextSequenceFromCodes(codes: string[]): number {
  let maxSeq = 0;
  for (const code of codes) {
    const match = code.match(/-(\d+)$/);
    if (match) {
      const n = Number(match[1]);
      if (Number.isFinite(n) && n > maxSeq) maxSeq = n;
    }
  }
  return maxSeq + 1;
}

export async function GET(req: NextRequest) {
  try {
    if (!SHEET_ID) {
      return NextResponse.json(
        { error: "GS_SHEET_ID belum diset", code: "MISSING_SHEET_ID" },
        { status: 500 }
      );
    }

    const { searchParams } = new URL(req.url);
    const q = safeStr(searchParams.get("q")).toLowerCase();
    const kategori = safeStr(searchParams.get("kategori"));
    const status = safeStr(searchParams.get("status")).toLowerCase();
    const readyOnly = searchParams.get("ready_only") === "true";

    const sheets = getSheets();
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: `${TAB_NAME}!A2:R`,
    });

    const rows = res.data.values ?? [];

    const items = rows
      .map((r, idx) => {
        const validasiFinance = safeStr(r[15]) || "PENDING_FINANCE_CHECK";
        const statusItem = safeStr(r[16]) || "Pending Review";
        return {
          rowNumber: idx + 2,
          kodeItem: safeStr(r[0]),
          namaItem: safeStr(r[1]),
          jenisItem: safeStr(r[2]),
          kategori: safeStr(r[3]),
          spesifikasi: safeStr(r[4]),
          brand: safeStr(r[5]),
          satuanUtama: safeStr(r[6]),
          satuanPembelian: safeStr(r[7]),
          hargaExcludePpn: safeNumber(r[8]),
          ppnRp: safeNumber(r[9]),
          hargaIncludePpn: safeNumber(r[10]),
          perlakuanHarga: safeStr(r[11]),
          catatanHarga: safeStr(r[12]),
          costCodeDefault: safeStr(r[13]),
          coaMapping: safeStr(r[14]),
          validasiFinance,
          statusItem,
          createdAt: safeStr(r[17]),
          // Gate pemakaian untuk MR/PO
          isPoReady:
            statusItem.toLowerCase() === "active" &&
            validasiFinance.toUpperCase() === "APPROVED",
        };
      })
      .filter((item) => item.kodeItem || item.namaItem)
      .filter((item) => {
        if (readyOnly && !item.isPoReady) return false;
        if (kategori && item.kategori !== kategori) return false;
        if (status && item.statusItem.toLowerCase() !== status) return false;
        if (q) {
          const hay =
            `${item.kodeItem} ${item.namaItem} ${item.spesifikasi} ${item.brand} ${item.coaMapping}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

    return NextResponse.json({ ok: true, total: items.length, items });
  } catch (err) {
    console.error("GET /api/purchasing/items error:", err);
    return NextResponse.json(
      { error: "Gagal memuat daftar Item Master", code: "UNKNOWN" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!SHEET_ID) {
      return NextResponse.json(
        { error: "GS_SHEET_ID belum diset", code: "MISSING_SHEET_ID" },
        { status: 500 }
      );
    }

    const body = await req.json();
    const parsed = CreateItemMasterSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Data tidak valid",
          code: "VALIDATION_ERROR",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const sheets = getSheets();

    // Baca data lama sekaligus untuk: 1) Check Duplicate, 2) Sequence kode_item
    const existingRes = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: `${TAB_NAME}!A2:F`,
    });
    const existingRows = existingRes.data.values ?? [];

    // 1. Check Duplicate (namaItem + brand + spesifikasi)
    const candName = normKey(d.namaItem);
    const candBrand = normKey(d.brand);
    const candSpec = normKey(d.spesifikasi);
    const dupRow = existingRows.find(
      (r) =>
        normKey(r?.[1]) === candName &&
        normKey(r?.[5]) === candBrand &&
        normKey(r?.[4]) === candSpec
    );

    if (dupRow) {
      return NextResponse.json(
        {
          error: `Item duplikat terdeteksi: ${safeStr(dupRow[0])} (${safeStr(
            dupRow[1]
          )} · ${safeStr(dupRow[5])})`,
          code: "DUPLICATE_ITEM",
          duplicate: {
            kodeItem: safeStr(dupRow[0]),
            namaItem: safeStr(dupRow[1]),
            brand: safeStr(dupRow[5]),
            spesifikasi: safeStr(dupRow[4]),
          },
        },
        { status: 409 }
      );
    }

    const rec = recommendItemClassification(d.namaItem, d.spesifikasi);
    const jenisItem = d.jenisItem ?? rec.jenisItem;
    const kategori = d.kategori ?? rec.kategori;
    const coaMapping =
      d.coaMapping && d.coaMapping !== "—"
        ? d.coaMapping
        : CATEGORY_COA_RECOMMENDATION[kategori];
    const validasiFinance: FinanceValidation = "PENDING_FINANCE_CHECK";
    const statusItem: ItemStatus = "Pending Review";

    const ppnRate = (d.ppnEfektifPersen ?? EFFECTIVE_PPN_RATE * 100) / 100;

    // 2. Hitung ulang sesuai perlakuanHarga (EXCLUDE_PPN / INCLUDE_PPN)
    const inputPrice =
      d.perlakuanHarga === "INCLUDE_PPN"
        ? d.estimasiHargaIncludePpn ?? d.estimasiHargaStandar
        : d.estimasiHargaStandar;

    const priceCalc = calculateEffectivePpnPrice(
      inputPrice,
      d.perlakuanHarga,
      ppnRate
    );

    const existingCodes = existingRows
      .map((row) => safeStr(row?.[0]))
      .filter(Boolean);
    const existingCodeSet = new Set(existingCodes.map((c) => c.toLowerCase()));

    const now = new Date();
    let seq = nextSequenceFromCodes(existingCodes);
    let kodeItem = buildItemMasterCode(jenisItem, seq, now);

    while (existingCodeSet.has(kodeItem.toLowerCase())) {
      seq += 1;
      kodeItem = buildItemMasterCode(jenisItem, seq, now);
    }

    const row = [
      kodeItem, // A
      d.namaItem, // B
      jenisItem, // C
      kategori, // D
      d.spesifikasi, // E
      d.brand, // F
      d.satuanUtama, // G
      d.satuanPembelian || d.satuanUtama, // H
      priceCalc.hargaDasar ?? "", // I
      priceCalc.ppn ?? "", // J
      priceCalc.totalIncludePpn ?? "", // K
      d.perlakuanHarga, // L
      d.catatanHarga, // M
      d.costCodeDefault, // N
      coaMapping, // O
      validasiFinance, // P
      statusItem, // Q: dipaksa server
      now.toISOString(), // R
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
        statusItem,
        hargaDasar: priceCalc.hargaDasar,
        ppn: priceCalc.ppn,
        totalIncludePpn: priceCalc.totalIncludePpn,
        updatedRange: res.data.updates?.updatedRange ?? null,
      },
      { status: 201 }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const isRange = /Unable to parse range/i.test(msg);
    const isPermission = /permission|forbidden|403/i.test(msg);

    console.error("POST /api/purchasing/items error:", err);

    return NextResponse.json(
      {
        error: "Gagal menyimpan Item Master ke Google Sheets",
        code: isRange
          ? "TAB_NOT_FOUND"
          : isPermission
          ? "PERMISSION_DENIED"
          : "UNKNOWN",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    if (!SHEET_ID) {
      return NextResponse.json(
        { error: "GS_SHEET_ID belum diset", code: "MISSING_SHEET_ID" },
        { status: 500 }
      );
    }

    const body = await req.json();
    const parsed = PatchItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Payload PATCH tidak valid",
          code: "VALIDATION_ERROR",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { kodeItem, statusItem, validasiFinance, coaMapping, catatanHarga } =
      parsed.data;

    const sheets = getSheets();
    const readRes = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: `${TAB_NAME}!A2:R`,
    });

    const rows = readRes.data.values ?? [];
    const targetIdx = rows.findIndex(
      (r) => safeStr(r[0]).toLowerCase() === kodeItem.toLowerCase()
    );

    if (targetIdx === -1) {
      return NextResponse.json(
        { error: "Kode_Item tidak ditemukan", code: "NOT_FOUND" },
        { status: 404 }
      );
    }

    const rowNumber = targetIdx + 2;
    const currentRow = rows[targetIdx] ?? [];

    const existingCatatan = safeStr(currentRow[12]);
    const existingCoa = safeStr(currentRow[14]);
    const existingValidasiRaw = safeStr(currentRow[15]);
    const existingValidasi: FinanceValidation = isFinanceValidation(
      existingValidasiRaw
    )
      ? existingValidasiRaw
      : "PENDING_FINANCE_CHECK";
    const existingStatus = safeStr(currentRow[16]) || "Pending Review";

    const nextCatatan =
      catatanHarga !== undefined ? catatanHarga : existingCatatan;
    const nextCoa = coaMapping !== undefined ? coaMapping : existingCoa;
    const nextValidasi: FinanceValidation =
      validasiFinance !== undefined ? validasiFinance : existingValidasi;
    let nextStatus = statusItem !== undefined ? statusItem : existingStatus;

    // Jika Finance menolak atau minta revisi, item tidak boleh tetap Active
    if (
      nextValidasi === "REJECTED" ||
      nextValidasi === "REVISION_REQUIRED"
    ) {
      if (nextStatus === "Active") {
        nextStatus = "Pending Review";
      }
    }

    // Gate: Item ACTIVE wajib Finance APPROVED
    if (nextStatus === "Active" && nextValidasi !== "APPROVED") {
      return NextResponse.json(
        {
          error:
            "Item belum bisa diaktifkan sebelum validasi Finance berstatus APPROVED.",
          code: "FINANCE_VALIDATION_REQUIRED",
        },
        { status: 400 }
      );
    }

    await sheets.spreadsheets.values.update({
      spreadsheetId: SHEET_ID,
      range: `${TAB_NAME}!M${rowNumber}:Q${rowNumber}`,
      valueInputOption: "USER_ENTERED",
      requestBody: {
        values: [
          [
            nextCatatan, // M
            safeStr(currentRow[13]), // N (costCodeDefault tetap)
            nextCoa, // O
            nextValidasi, // P
            nextStatus, // Q
          ],
        ],
      },
    });

    return NextResponse.json({
      ok: true,
      kodeItem: safeStr(currentRow[0]) || kodeItem,
      rowNumber,
      coaMapping: nextCoa,
      validasiFinance: nextValidasi,
      statusItem: nextStatus,
      isPoReady:
        nextStatus.toLowerCase() === "active" && nextValidasi === "APPROVED",
    });
  } catch (err) {
    console.error("PATCH /api/purchasing/items error:", err);
    return NextResponse.json(
      { error: "Gagal mengupdate Item Master", code: "UNKNOWN" },
      { status: 500 }
    );
  }
}
