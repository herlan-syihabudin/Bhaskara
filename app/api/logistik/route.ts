export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { google } from "googleapis";

/* =====================
   GOOGLE SHEETS AUTH
===================== */
async function getSheets() {
  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GS_CLIENT_EMAIL!,
      private_key: process.env.GS_PRIVATE_KEY!.replace(/\\n/g, "\n"),
    },
    scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
  });

  return google.sheets({ version: "v4", auth });
}

/* =====================
   HELPER TANGGAL AMAN
===================== */
function toValidDate(value?: string): Date | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

/* =====================
   GET MATERIAL REQUEST SUMMARY
===================== */
export async function GET() {
  try {
    const sheets = await getSheets();
    const SHEET_ID = process.env.GS_SHEET_ID!;

    // Ganti "MATERIAL_REQUEST" sesuai nama tab asli di Google Sheets
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: "MATERIAL_REQUEST!A:N",
    });

    const [, ...rows] = res.data.values ?? [];

    /* ===== PRIORITY STATUS (UPPERCASE) ===== */
    // PENDING ditaruh paling tinggi agar yang butuh ACC tidak ketimpa
    const priority: Record<string, number> = {
      PENDING: 3,
      REVISION: 2,
      REJECTED: 1,
      APPROVED: 0,
    };

    const grouped: Record<
      string,
      {
        project_id: string;
        project_name: string;
        totalRequest: number;
        totalQty: number;
        pendingCount: number;
        approvedCount: number;
        status: string;
        lastUpdate: string;
      }
    > = {};

    rows.forEach((r) => {
      const project_id = r[2]?.trim();
      if (!project_id) return;

      const project_name = r[3]?.trim() || "";
      const requestDate = r[4]?.trim() || "";
      const qtyRaw = Number(r[7] || 0);
      const qty = Number.isNaN(qtyRaw) ? 0 : qtyRaw;

      const statusRaw = (r[10] || "PENDING").trim().toUpperCase();
      const status = priority[statusRaw] !== undefined ? statusRaw : "PENDING";

      const createdAt = r[11]?.trim() || "";
      const approvedAt = r[13]?.trim() || "";

      if (!grouped[project_id]) {
        grouped[project_id] = {
          project_id,
          project_name,
          totalRequest: 0,
          totalQty: 0,
          pendingCount: 0,
          approvedCount: 0,
          status: "APPROVED",
          lastUpdate: "",
        };
      }

      const item = grouped[project_id];

      /* ===== HITUNGAN ===== */
      item.totalRequest += 1;
      item.totalQty += qty;

      if (status === "PENDING") item.pendingCount += 1;
      if (status === "APPROVED") item.approvedCount += 1;

      /* ===== STATUS PRIORITY (ANTI KETIMPA) ===== */
      if (priority[status] > priority[item.status]) {
        item.status = status;
      }

      /* ===== LAST UPDATE (SKIP NILAI NON-TANGGAL SEPERTI "Herlan") ===== */
      const candidateStr =
        [approvedAt, createdAt, requestDate].find((v) => toValidDate(v)) || "";
      if (candidateStr) {
        const candidateDate = toValidDate(candidateStr)!;
        const prevDate = toValidDate(item.lastUpdate);
        if (!prevDate || candidateDate > prevDate) {
          item.lastUpdate = candidateStr;
        }
      }
    });

    return NextResponse.json(Object.values(grouped));
  } catch (error) {
    console.error("MATERIAL REQUEST API ERROR:", error);
    return NextResponse.json(
      { error: "Failed load material request data" },
      { status: 500 }
    );
  }
}
