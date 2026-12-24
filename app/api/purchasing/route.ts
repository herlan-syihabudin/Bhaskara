export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { google } from "googleapis";
import type { PurchasingSummary } from "@/lib/types/purchasing";


function getSheetsClient() {
  const clientEmail = process.env.GS_CLIENT_EMAIL;
  const privateKey = process.env.GS_PRIVATE_KEY;

  if (!clientEmail || !privateKey) {
    throw new Error("Environment GS_CLIENT_EMAIL / GS_PRIVATE_KEY belum diatur.");
  }

  const normalizedPrivateKey = privateKey
    .replace(/^["']|["']$/g, "")
    .replace(/\\n/g, "\n")
    .trim();

  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: clientEmail,
      private_key: normalizedPrivateKey,
    },
    scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
  });

  return google.sheets({ version: "v4", auth });
}

function classifyStatus(rawStatus: string): "RECEIVED" | "ORDERED" | "PENDING" {
  const s = rawStatus.trim().toUpperCase();
  if (s === "RECEIVED" || s === "DONE" || s === "SELESAI" || s === "CLOSED") {
    return "RECEIVED";
  }
  if (
    s === "ORDERED" ||
    s === "ON_DELIVERY" ||
    s === "ON DELIVERY" ||
    s === "DELIVERED" ||
    s === "PARTIAL" ||
    s === "PROCESS" ||
    s === "IN_PROGRESS"
  ) {
    return "ORDERED";
  }
  return "PENDING";
}

export async function GET() {
  try {
    // Pastikan nama env sama persis dengan di .env.local & hosting
    const sheetId = process.env.GS_SHEET_ID;
    if (!sheetId) {
      return NextResponse.json(
        { error: "Environment GS_SHEET_ID belum diatur." },
        { status: 500 }
      );
    }

    const sheets = getSheetsClient();
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: "MATERIAL_REQUESTS!A:L",
    });

    const [, ...rows] = res.data.values ?? [];

    const grouped: Record<
      string,
      {
        project_id: string;
        jumlahItem: number;
        receivedCount: number;
        orderedCount: number;
        pendingCount: number;
      }
    > = {};

    // Kolom MATERIAL_REQUESTS di DB_BBM_ERP:
    // A(0): mr_id | B(1): tanggal | C(2): project_id | D(3): nama_item
    // E(4): qty   | F(5): satuan  | G(6): prioritas  | H(7): status
    rows.forEach((row) => {
      const projectId = String(row[2] ?? "").trim();
      if (!projectId) return; // Skip baris kosong

      const statusBucket = classifyStatus(String(row[7] ?? ""));

      if (!grouped[projectId]) {
        grouped[projectId] = {
          project_id: projectId,
          jumlahItem: 0,
          receivedCount: 0,
          orderedCount: 0,
          pendingCount: 0,
        };
      }

      grouped[projectId].jumlahItem += 1;
      if (statusBucket === "RECEIVED") grouped[projectId].receivedCount += 1;
      else if (statusBucket === "ORDERED") grouped[projectId].orderedCount += 1;
      else grouped[projectId].pendingCount += 1;
    });

    const result: PurchasingSummary[] = Object.values(grouped)
      .map((item) => {
        const progressPercent =
          item.jumlahItem > 0
            ? (item.receivedCount / item.jumlahItem) * 100
            : 0;

        const status =
          item.jumlahItem > 0 && item.receivedCount === item.jumlahItem
            ? "DONE"
            : item.receivedCount > 0
            ? "PARTIAL"
            : item.orderedCount > 0
            ? "ORDERED"
            : "PENDING";

        return {
          ...item,
          progressPercent: Number(progressPercent.toFixed(1)),
          status,
        };
      })
      .sort((a, b) => a.project_id.localeCompare(b.project_id, "id"));

    return NextResponse.json(result);
  } catch (err) {
    console.error("PURCHASING ERROR:", err);
    return NextResponse.json(
      { error: "Gagal mengambil data purchasing dari Google Sheets." },
      { status: 500 }
    );
  }
}
