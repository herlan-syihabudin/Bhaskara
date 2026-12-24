import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sheets, SHEET_ID } from "@/lib/googleSheets";

const CreateItemSchema = z.object({
  kodeProyek: z.string().min(1, "Kode proyek wajib diisi"),
  namaItem: z.string().min(1, "Nama item wajib diisi"),
  qty: z.coerce.number().positive("Qty harus lebih dari 0"),
  satuan: z.string().min(1, "Satuan wajib diisi"),
  hargaSatuan: z.coerce.number().nonnegative("Harga satuan tidak boleh negatif"),
  pic: z.string().min(1, "PIC wajib diisi"),
  catatan: z.string().optional().default(""),
});

const TAB_NAME = process.env.GS_TAB_ITEMS || "Items";

export async function POST(req: NextRequest) {
  try {
    if (!SHEET_ID) {
      return NextResponse.json(
        { error: "GS_SHEET_ID belum diset di environment variable" },
        { status: 500 }
      );
    }

    const body = await req.json();
    const parsed = CreateItemSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Input tidak valid", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { kodeProyek, namaItem, qty, satuan, hargaSatuan, pic, catatan } =
      parsed.data;
    const total = qty * hargaSatuan;
    const createdAt = new Date().toISOString();

    const res = await sheets.spreadsheets.values.append({
      spreadsheetId: SHEET_ID,
      range: `${TAB_NAME}!A:I`,
      valueInputOption: "USER_ENTERED",
      insertDataOption: "INSERT_ROWS",
      requestBody: {
        values: [
          [
            createdAt,
            kodeProyek,
            namaItem,
            qty,
            satuan,
            hargaSatuan,
            total,
            pic,
            catatan,
          ],
        ],
      },
    });

    return NextResponse.json(
      {
        ok: true,
        updatedRange: res.data.updates?.updatedRange ?? null,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/items error:", err);
    return NextResponse.json(
      { error: "Gagal menambahkan item ke Google Sheets" },
      { status: 500 }
    );
  }
}
