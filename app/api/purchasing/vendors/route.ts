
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
  "ACTIVE",
  "INACTIVE",
  "BLACKLIST",
] as const;

const VendorFieldsSchema = z.object({
  nama_vendor: z.string().trim().min(2, "Nama vendor minimal 2 karakter"),
  kategori: z.string().trim().default("Material"),
  pic_nama: z.string().trim().default(""),
  no_tlp: z.string().trim().default(""),
  email: z.string().trim().email("Format email tidak valid").or(z.literal("")).default(""),
  alamat: z.string().trim().default(""),
  kota: z.string().trim().default(""),
  bank: z.string().trim().default(""),
  no_rekening: z.string().trim().default(""),
  atas_nama: z.string().trim().default(""),
  npwp: z.string().trim().default(""),
  no_sbu_kualifikasi: z.string().trim().default(""),
  tarif_pph: z.string().trim().default(""),
  top_hari: z.string().trim().regex(/^\d+$/, "TOP harus berupa angka").default("30"),
  catatan: z.string().trim().default(""),
});

const CreateVendorSchema = VendorFieldsSchema;

const UpdateVendorSchema = VendorFieldsSchema.partial().extend({
  rowNumber: z.number().int().min(2),
  status: z.enum(VENDOR_STATUSES).optional(),
});

type VendorFields = z.infer<typeof VendorFieldsSchema>;

type VendorRecord = VendorFields & {
  vendor_id: string;
  status: (typeof VENDOR_STATUSES)[number];
};

function safeStr(value: unknown): string {
  return String(value ?? "").trim();
}

function normalizeKey(value: unknown): string {
  return safeStr(value)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function normalizeStatus(value: unknown): VendorRecord["status"] {
  const status = safeStr(value).toUpperCase();

  if (status === "ACTIVE" || status === "AKTIF") return "ACTIVE";
  if (status === "INACTIVE" || status === "NONAKTIF") return "INACTIVE";
  if (status === "BLACKLIST") return "BLACKLIST";

  return "PENDING_VERIFY";
}

function rowToVendor(row: unknown[]): VendorRecord {
  return {
    vendor_id: safeStr(row[0]),
    nama_vendor: safeStr(row[1]),
    kategori: safeStr(row[2]) || "Material",
    pic_nama: safeStr(row[3]),
    no_tlp: safeStr(row[4]),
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
    vendor.no_tlp,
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

function getMissingVendorFields(vendor: VendorRecord): string[] {
  const missing: string[] = [];

  if (!vendor.nama_vendor) missing.push("Nama Vendor");
  if (!vendor.kategori) missing.push("Kategori");
  if (!vendor.alamat) missing.push("Alamat");
  if (!vendor.kota) missing.push("Kota");

  if (!vendor.no_tlp && !vendor.email) {
    missing.push("Nomor Telepon atau Email");
  }

  if (!vendor.npwp) missing.push("NPWP");
  if (!vendor.bank) missing.push("Bank");
  if (!vendor.no_rekening) missing.push("Nomor Rekening");
  if (!vendor.atas_nama) missing.push("Nama Pemilik Rekening");
  if (!vendor.tarif_pph) missing.push("Tarif PPh");

  return missing;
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
  existing: VendorRecord[],
): VendorRecord | undefined {
  const candidateName = normalizeKey(candidate.nama_vendor);
  const candidateNpwp = normalizeKey(candidate.npwp);
  const candidateAccount = normalizeKey(candidate.no_rekening);
  const candidateBank = normalizeKey(candidate.bank);

  return existing.find((vendor) => {
    const sameName =
      candidateName &&
      normalizeKey(vendor.nama_vendor) === candidateName;

    const sameNpwp =
      candidateNpwp &&
      normalizeKey(vendor.npwp) === candidateNpwp;

    const sameAccount =
      candidateAccount &&
      candidateBank &&
      normalizeKey(vendor.no_rekening) === candidateAccount &&
      normalizeKey(vendor.bank) === candidateBank;

    return Boolean(sameName || sameNpwp || sameAccount);
  });
}

function withCompleteness(vendor: VendorRecord) {
  const missingFields = getMissingVendorFields(vendor);

  return {
    ...vendor,
    is_complete: missingFields.length === 0,
    missing_fields: missingFields,
  };
}

function errorResponse(error: unknown) {
  console.error("MASTER_VENDOR API error:", error);

  return NextResponse.json(
    {
      success: false,
      message: "Terjadi kesalahan pada server.",
    },
    { status: 500 },
  );
}

// GET: Daftar vendor
export async function GET(request: NextRequest) {
  try {
    const sheets = getSheets();

    const { searchParams } = new URL(request.url);

    const search = safeStr(searchParams.get("search")).toLowerCase();
    const statusFilter = safeStr(searchParams.get("status")).toUpperCase();
    const completenessFilter = safeStr(
      searchParams.get("completeness"),
    ).toUpperCase();

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: RANGE,
    });

    const rows = response.data.values ?? [];
    const vendors = rows.slice(1).map(rowToVendor);

    const filtered = vendors
      .map(withCompleteness)
      .filter((vendor) => {
        if (
          statusFilter &&
          statusFilter !== "ALL" &&
          vendor.status !== statusFilter
        ) {
          return false;
        }

        if (
          completenessFilter === "COMPLETE" &&
          !vendor.is_complete
        ) {
          return false;
        }

        if (
          completenessFilter === "INCOMPLETE" &&
          vendor.is_complete
        ) {
          return false;
        }

        if (search) {
          const searchable = [
            vendor.vendor_id,
            vendor.nama_vendor,
            vendor.kategori,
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

// POST: Registrasi vendor baru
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
        { status: 400 },
      );
    }

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: DATA_RANGE,
    });

    const rows = response.data.values ?? [];
    const existingVendors = rows.map(rowToVendor);

    const vendor: VendorRecord = {
      vendor_id: generateVendorId(rows),
      ...parsed.data,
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
        { status: 409 },
      );
    }

    await sheets.spreadsheets.values.append({
      spreadsheetId: SHEET_ID,
      range: DATA_RANGE,
      valueInputOption: "USER_ENTERED",
      insertDataOption: "INSERT_ROWS",
      requestBody: {
        values: [vendorToRow(vendor)],
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Vendor berhasil didaftarkan dan menunggu verifikasi.",
        data: withCompleteness(vendor),
      },
      { status: 201 },
    );
  } catch (error) {
    return errorResponse(error);
  }
}

// PATCH: Update data vendor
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
        { status: 400 },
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
        {
          success: false,
          message: "Vendor tidak ditemukan.",
        },
        { status: 404 },
      );
    }

    const currentVendor = rowToVendor(currentRow);

    const updatedVendor: VendorRecord = {
      ...currentVendor,
      ...updates,
      status: status ?? currentVendor.status,
    };

    if (updatedVendor.status === "ACTIVE") {
      const missingFields = getMissingVendorFields(updatedVendor);

      if (missingFields.length > 0) {
        return NextResponse.json(
          {
            success: false,
            code: "INCOMPLETE_VENDOR",
            message:
              "Vendor belum dapat diaktifkan karena data belum lengkap.",
            missing_fields: missingFields,
          },
          { status: 422 },
        );
      }
    }

    // Cek duplikasi terhadap vendor lain.
    const allResponse = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: DATA_RANGE,
    });

    const allRows = allResponse.data.values ?? [];

    const otherVendors = allRows
      .map((row, index) => ({
        rowNumber: index + 2,
        vendor: rowToVendor(row),
      }))
      .filter((item) => item.rowNumber !== rowNumber)
      .map((item) => item.vendor);

    const duplicate = isDuplicate(updatedVendor, otherVendors);

    if (duplicate) {
      return NextResponse.json(
        {
          success: false,
          code: "DUPLICATE_VENDOR",
          message:
            "Perubahan ditolak karena data terindikasi duplikat.",
          duplicate: {
            vendor_id: duplicate.vendor_id,
            nama_vendor: duplicate.nama_vendor,
          },
        },
        { status: 409 },
      );
    }

    await sheets.spreadsheets.values.update({
      spreadsheetId: SHEET_ID,
      range: `${TAB_NAME}!A${rowNumber}:Q${rowNumber}`,
      valueInputOption: "USER_ENTERED",
      requestBody: {
        values: [vendorToRow(updatedVendor)],
      },
    });

    return NextResponse.json({
      success: true,
      message: "Data vendor berhasil diperbarui.",
      data: withCompleteness(updatedVendor),
    });
  } catch (error) {
    return errorResponse(error);
  }
}
