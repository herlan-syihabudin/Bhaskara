import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSheets, SHEET_ID } from "@/lib/googleSheets";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TAB_NAME = process.env.GS_TAB_MASTER_VENDOR || "MASTER_VENDOR";
const RANGE = `${TAB_NAME}!A:Q`;
const DATA_RANGE = `${TAB_NAME}!A2:Q`;

const VENDOR_STATUSES = [
  "PENDING_VERIFY",
  "APPROVED",
  "ACTIVE",
  "SUSPENDED",
  "INACTIVE",
  "BLACKLIST",
] as const;

export type VendorType =
  | "MATERIAL_SUPPLIER"
  | "SUBCONTRACTOR"
  | "SERVICE_PROVIDER"
  | "EQUIPMENT_RENTAL"
  | "MANUFACTURER"
  | "DISTRIBUTOR"
  | "GENERAL_SUPPLIER";

const VendorFieldsSchema = z.object({
  nama_vendor: z.string().trim().min(2, "Nama vendor minimal 2 karakter"),
  kategori: z.string().trim().default("Material"),
  pic_nama: z.string().trim().default(""),
  no_tlp: z.string().trim().default(""),
  email: z
    .string()
    .trim()
    .email("Format email tidak valid")
    .or(z.literal(""))
    .default(""),
  alamat: z.string().trim().default(""),
  kota: z.string().trim().default(""),
  bank: z.string().trim().default(""),
  no_rekening: z.string().trim().default(""),
  atas_nama: z.string().trim().default(""),
  npwp: z.string().trim().default(""),
  no_sbu_kualifikasi: z.string().trim().default(""),
  tarif_pph: z.string().trim().default(""),
  top_hari: z
    .string()
    .trim()
    .regex(/^\d+$/, "TOP harus berupa angka")
    .default("30"),
  catatan: z.string().trim().default(""),
});

const CreateVendorSchema = VendorFieldsSchema;

const UpdateVendorSchema = VendorFieldsSchema.partial().extend({
  rowNumber: z.number().int().min(2),
  status: z.enum(VENDOR_STATUSES).optional(),
});

type VendorFields = z.infer<typeof VendorFieldsSchema>;

type VendorRecord = VendorFields & {
  rowNumber?: number;
  vendor_id: string;
  status: (typeof VENDOR_STATUSES)[number];
};

function safeStr(value: unknown): string {
  return String(value ?? "").trim();
}

function normalizePhone(value: unknown): string {
  const raw = safeStr(value).replace(/\s+/g, "");
  if (!raw) return "";
  // Jika diawali '8' dan 9-12 digit (khas Excel/Sheets potong nol di depan)
  if (/^8\d{8,12}$/.test(raw)) return `0${raw}`;
  return raw;
}

function normalizeKey(value: unknown): string {
  return safeStr(value)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function normalizeStatus(value: unknown): VendorRecord["status"] {
  const status = safeStr(value).toUpperCase();
  if (status === "APPROVED") return "APPROVED";
  if (status === "ACTIVE" || status === "AKTIF") return "ACTIVE";
  if (status === "SUSPENDED" || status === "SUSPEND") return "SUSPENDED";
  if (status === "INACTIVE" || status === "NONAKTIF") return "INACTIVE";
  if (status === "BLACKLIST" || status === "BLACKLISTED") return "BLACKLIST";
  return "PENDING_VERIFY";
}

function inferVendorType(kategori: string): VendorType {
  const k = kategori.toLowerCase();
  if (k.includes("subkon") || k.includes("baja") && k.includes("las")) {
    return "SUBCONTRACTOR";
  }
  if (k.includes("sewa") || k.includes("rental") || k.includes("scaffolding")) {
    return "EQUIPMENT_RENTAL";
  }
  if (k.includes("jasa") || k.includes("cleaning") || k.includes("service")) {
    return "SERVICE_PROVIDER";
  }
  if (k.includes("general") || k.includes("operasional")) {
    return "GENERAL_SUPPLIER";
  }
  return "MATERIAL_SUPPLIER";
}

function maskAccountNumber(acc: string): string {
  const clean = acc.replace(/\s+/g, "");
  if (!clean) return "";
  if (clean.length <= 4) return clean;
  return `${"•".repeat(Math.min(6, clean.length - 4))}${clean.slice(-4)}`;
}

function rowToVendor(row: unknown[], rowNumber?: number): VendorRecord {
  return {
    rowNumber,
    vendor_id: safeStr(row[0]),
    nama_vendor: safeStr(row[1]),
    kategori: safeStr(row[2]) || "Material",
    pic_nama: safeStr(row[3]),
    no_tlp: normalizePhone(row[4]),
    email: safeStr(row[5]),
    alamat: safeStr(row[6]),
    kota: safeStr(row[7]),
    bank: safeStr(row[8]),
    no_rekening: safeStr(row[9]),
    atas_nama: safeStr(row[10]),
    npwp: safeStr(row[11]),
    no_sbu_kualifikasi: safeStr(row[12]),
    tarif_pph: safeStr(row[13]),
    top_hari: safeStr(row[14]) || "30",
    status: normalizeStatus(row[15]),
    catatan: safeStr(row[16]),
  };
}

function vendorToRow(vendor: VendorRecord): string[] {
  return [
    vendor.vendor_id,
    vendor.nama_vendor,
    vendor.kategori,
    vendor.pic_nama,
    normalizePhone(vendor.no_tlp),
    vendor.email,
    vendor.alamat,
    vendor.kota,
    vendor.bank,
    vendor.no_rekening,
    vendor.atas_nama,
    vendor.npwp,
    vendor.no_sbu_kualifikasi,
    vendor.tarif_pph,
    vendor.top_hari,
    vendor.status,
    vendor.catatan,
  ];
}

/**
 * Evaluasi kelengkapan 2 level berdasarkan Vendor Type
 */
function evaluateVendorReadiness(vendor: VendorRecord) {
  const vendor_type = inferVendorType(vendor.kategori);

  // Level A: Persyaratan minimum transaksi (untuk terbit PO)
  const missingTransaction: string[] = [];
  if (!vendor.nama_vendor) missingTransaction.push("Nama Vendor");
  if (!vendor.kategori) missingTransaction.push("Kategori");
  if (!vendor.alamat) missingTransaction.push("Alamat");
  if (!vendor.kota) missingTransaction.push("Kota");
  if (!vendor.no_tlp && !vendor.email) {
    missingTransaction.push("Nomor Telepon atau Email");
  }

  // Level B: Persyaratan administrasi & keuangan (untuk AP / Pajak)
  const missingAdmin: string[] = [];
  if (!vendor.npwp) missingAdmin.push("NPWP");
  if (!vendor.tarif_pph) missingAdmin.push("Tarif PPh");
  if (!vendor.bank) missingAdmin.push("Bank");
  if (!vendor.no_rekening) missingAdmin.push("Nomor Rekening");
  if (!vendor.atas_nama) missingAdmin.push("Nama Pemilik Rekening");
  // SBU hanya diwajibkan untuk Subkontraktor
  if (vendor_type === "SUBCONTRACTOR" && !vendor.no_sbu_kualifikasi) {
    missingAdmin.push("No. SBU / Kualifikasi");
  }

  const missing_fields = [...missingTransaction, ...missingAdmin];
  const isBlockedStatus =
    vendor.status === "BLACKLIST" ||
    vendor.status === "SUSPENDED" ||
    vendor.status === "INACTIVE";

  return {
    vendor_type,
    transaction_ready: !isBlockedStatus && missingTransaction.length === 0,
    ap_ready: !isBlockedStatus && missingAdmin.length === 0,
    is_complete: missing_fields.length === 0,
    missing_transaction: missingTransaction,
    missing_admin: missingAdmin,
    missing_fields,
  };
}

function generateVendorId(rows: unknown[][]): string {
  let maxNumber = 0;
  for (const row of rows) {
    const id = safeStr(row[0]);
    const match = id.match(/^VND-(\d+)$/i);
    if (match) {
      maxNumber = Math.max(maxNumber, Number(match[1]));
    }
  }
  return `VND-${String(maxNumber + 1).padStart(4, "0")}`;
}

function isDuplicate(
  candidate: VendorRecord,
  existing: VendorRecord[]
): VendorRecord | undefined {
  const candidateName = normalizeKey(candidate.nama_vendor);
  const candidateNpwp = normalizeKey(candidate.npwp);
  const candidateAccount = normalizeKey(candidate.no_rekening);
  const candidateBank = normalizeKey(candidate.bank);

  return existing.find((vendor) => {
    const sameName =
      candidateName && normalizeKey(vendor.nama_vendor) === candidateName;
    const sameNpwp =
      candidateNpwp && normalizeKey(vendor.npwp) === candidateNpwp;
    const sameAccount =
      candidateAccount &&
      candidateBank &&
      normalizeKey(vendor.no_rekening) === candidateAccount &&
      normalizeKey(vendor.bank) === candidateBank;
    return Boolean(sameName || sameNpwp || sameAccount);
  });
}

function withMetadata(vendor: VendorRecord) {
  const readiness = evaluateVendorReadiness(vendor);
  return {
    ...vendor,
    no_rekening_masked: maskAccountNumber(vendor.no_rekening),
    ...readiness,
  };
}

function errorResponse(error: unknown) {
  console.error("MASTER_VENDOR API error:", error);
  return NextResponse.json(
    { success: false, message: "Terjadi kesalahan pada server." },
    { status: 500 }
  );
}

export async function GET(request: NextRequest) {
  try {
    const sheets = getSheets();
    const { searchParams } = new URL(request.url);

    const search = safeStr(searchParams.get("search")).toLowerCase();
    const statusFilter = safeStr(searchParams.get("status")).toUpperCase();
    const typeFilter = safeStr(searchParams.get("vendor_type")).toUpperCase();
    const completenessFilter = safeStr(
      searchParams.get("completeness")
    ).toUpperCase();

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: RANGE,
    });

    const rows = response.data.values ?? [];
    const vendors = rows
      .slice(1)
      .map((row, idx) => rowToVendor(row, idx + 2))
      .filter((v) => v.vendor_id || v.nama_vendor);

    const filtered = vendors.map(withMetadata).filter((vendor) => {
      if (
        statusFilter &&
        statusFilter !== "ALL" &&
        vendor.status !== statusFilter
      ) {
        return false;
      }
      if (
        typeFilter &&
        typeFilter !== "ALL" &&
        vendor.vendor_type !== typeFilter
      ) {
        return false;
      }
      if (completenessFilter === "COMPLETE" && !vendor.is_complete) return false;
      if (completenessFilter === "INCOMPLETE" && vendor.is_complete)
        return false;
      if (completenessFilter === "PO_READY" && !vendor.transaction_ready)
        return false;

      if (search) {
        const searchable = [
          vendor.vendor_id,
          vendor.nama_vendor,
          vendor.kategori,
          vendor.vendor_type,
          vendor.pic_nama,
          vendor.no_tlp,
          vendor.email,
          vendor.kota,
          vendor.npwp,
        ]
          .join(" ")
          .toLowerCase();
        if (!searchable.includes(search)) return false;
      }
      return true;
    });

    return NextResponse.json({
      success: true,
      total: filtered.length,
      data: filtered,
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const sheets = getSheets();
    const body = await request.json();
    const parsed = CreateVendorSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Data vendor tidak valid.",
          errors: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: DATA_RANGE,
    });

    const rows = response.data.values ?? [];
    const existingVendors = rows.map((r, idx) => rowToVendor(r, idx + 2));

    const vendor: VendorRecord = {
      vendor_id: generateVendorId(rows),
      ...parsed.data,
      no_tlp: normalizePhone(parsed.data.no_tlp),
      status: "PENDING_VERIFY",
    };

    const duplicate = isDuplicate(vendor, existingVendors);
    if (duplicate) {
      return NextResponse.json(
        {
          success: false,
          code: "DUPLICATE_VENDOR",
          message: "Vendor terindikasi sudah terdaftar.",
          duplicate: {
            vendor_id: duplicate.vendor_id,
            nama_vendor: duplicate.nama_vendor,
            status: duplicate.status,
          },
        },
        { status: 409 }
      );
    }

    await sheets.spreadsheets.values.append({
      spreadsheetId: SHEET_ID,
      range: DATA_RANGE,
      valueInputOption: "USER_ENTERED",
      insertDataOption: "INSERT_ROWS",
      requestBody: { values: [vendorToRow(vendor)] },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Vendor berhasil didaftarkan dan menunggu verifikasi.",
        data: withMetadata(vendor),
      },
      { status: 201 }
    );
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const sheets = getSheets();
    const body = await request.json();
    const parsed = UpdateVendorSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Data update vendor tidak valid.",
          errors: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { rowNumber, status, ...updates } = parsed.data;

    const currentResponse = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: `${TAB_NAME}!A${rowNumber}:Q${rowNumber}`,
    });

    const currentRow = currentResponse.data.values?.[0];
    if (!currentRow || currentRow.length === 0) {
      return NextResponse.json(
        { success: false, message: "Vendor tidak ditemukan." },
        { status: 404 }
      );
    }

    const currentVendor = rowToVendor(currentRow, rowNumber);
    const updatedVendor: VendorRecord = {
      ...currentVendor,
      ...updates,
      no_tlp: normalizePhone(updates.no_tlp ?? currentVendor.no_tlp),
      status: status ?? currentVendor.status,
    };

    // Gate Level A untuk ACTIVE / APPROVED
    if (
      updatedVendor.status === "ACTIVE" ||
      updatedVendor.status === "APPROVED"
    ) {
      const readiness = evaluateVendorReadiness(updatedVendor);
      if (readiness.missing_transaction.length > 0) {
        return NextResponse.json(
          {
            success: false,
            code: "INCOMPLETE_VENDOR_TRANSACTION",
            message:
              "Vendor belum dapat diaktifkan karena syarat minimum transaksi belum lengkap.",
            missing_fields: readiness.missing_transaction,
          },
          { status: 422 }
        );
      }
    }

    const allResponse = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: DATA_RANGE,
    });

    const allRows = allResponse.data.values ?? [];
    const otherVendors = allRows
      .map((row, index) => ({
        rowNumber: index + 2,
        vendor: rowToVendor(row, index + 2),
      }))
      .filter((item) => item.rowNumber !== rowNumber)
      .map((item) => item.vendor);

    const duplicate = isDuplicate(updatedVendor, otherVendors);
    if (duplicate) {
      return NextResponse.json(
        {
          success: false,
          code: "DUPLICATE_VENDOR",
          message: "Perubahan ditolak karena data terindikasi duplikat.",
          duplicate: {
            vendor_id: duplicate.vendor_id,
            nama_vendor: duplicate.nama_vendor,
          },
        },
        { status: 409 }
      );
    }

    await sheets.spreadsheets.values.update({
      spreadsheetId: SHEET_ID,
      range: `${TAB_NAME}!A${rowNumber}:Q${rowNumber}`,
      valueInputOption: "USER_ENTERED",
      requestBody: { values: [vendorToRow(updatedVendor)] },
    });

    return NextResponse.json({
      success: true,
      message: "Data vendor berhasil diperbarui.",
      data: withMetadata(updatedVendor),
    });
  } catch (error) {
    return errorResponse(error);
  }
}
