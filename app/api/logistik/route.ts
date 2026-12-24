export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { google } from "googleapis";

/* =====================
   GOOGLE SHEETS AUTH
===================== */

function getSheets() {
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
    // Samakan nama env dengan .env.local & hosting (GS_SHEET_ID vs GS_SPREADSHEET_ID)
    const SHEET_ID = process.env.GS_SHEET_ID;
    if (!SHEET_ID) {
      return NextResponse.json(
        { error: "Environment GS_SHEET_ID belum diatur." },
        { status: 500 }
      );
    }

    const sheets = getSheets();

    // 1x panggilan API untuk mengambil MATERIAL_REQUESTS + lookup nama proyek dari PROJECTS
    const res = await sheets.spreadsheets.values.batchGet({
      spreadsheetId: SHEET_ID,
      ranges: ["MATERIAL_REQUESTS!A:L", "PROJECTS!A:B"],
    });

    const [, ...mrRows] = res.data.valueRanges?.[0]?.values ?? [];
    const [, ...projectRows] = res.data.valueRanges?.[1]?.values ?? [];

    // Peta project_id -> nama_proyek
    const projectNameMap: Record<string, string> = {};
    projectRows.forEach((p) => {
      const id = String(p[0] ?? "").trim();
      const name = String(p[1] ?? "").trim();
      if (id) projectNameMap[id] = name;
    });

    /* ===== PRIORITY STATUS (UPPERCASE) ===== */
    // PENDING ditaruh paling tinggi agar yang butuh ACC tidak ketimpa
    const priority: Record<string, number> = {
      PENDING: 4,
      REVISION: 3,
      REJECTED: 2,
      APPROVED: 1,
      ORDERED: 0,
      ON_DELIVERY: 0,
      "ON DELIVERY": 0,
      DELIVERED: 0,
      PARTIAL: 0,
      RECEIVED: 0,
      DONE: 0,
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

    // Kolom MATERIAL_REQUESTS di DB_BBM_ERP:
    // A(0): mr_id | B(1): tanggal | C(2): project_id | D(3): nama_item
    // E(4): qty   | F(5): satuan  | G(6): prioritas  | H(7): status
    // I(8): requester | J(9): tgl_dibutuhkan | K(10): file_url | L(11): catatan
    mrRows.forEach((r) => {
      const project_id = String(r[2] ?? "").trim();
      if (!project_id) return;

      const project_name = projectNameMap[project_id] ?? "";
      const requestDate = String(r[1] ?? "").trim();
      const qtyRaw = Number(String(r[4] ?? "0").trim());
      const qty = Number.isNaN(qtyRaw) ? 0 : qtyRaw;

      const statusRaw = String(r[7] || "PENDING").trim().toUpperCase();
      const status = priority[statusRaw] !== undefined ? statusRaw : "PENDING";

      if (!grouped[project_id]) {
        grouped[project_id] = {
          project_id,
          project_name,
          totalRequest: 0,
          totalQty: 0,
          pendingCount: 0,
          approvedCount: 0,
          status,
          lastUpdate: "",
        };
      }

      const item = grouped[project_id];

      /* ===== HITUNGAN ===== */
      item.totalRequest += 1;
      item.totalQty += qty;

      if (status === "PENDING") item.pendingCount += 1;
      // Status lanjutan (ORDERED / RECEIVED / DONE) ikut dihitung sudah lolos approval
      if (priority[status] <= 1) item.approvedCount += 1;

      /* ===== STATUS PRIORITY (ANTI KETIMPA) ===== */
      if (priority[status] > priority[item.status]) {
        item.status = status;
      }

      /* ===== LAST UPDATE (dari kolom tanggal) ===== */
      const candidateDate = toValidDate(requestDate);
      if (candidateDate) {
        const prevDate = toValidDate(item.lastUpdate);
        if (!prevDate || candidateDate > prevDate) {
          item.lastUpdate = requestDate;
        }
      }
    });

    const result = Object.values(grouped).sort((a, b) =>
      a.project_id.localeCompare(b.project_id, "id")
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("MATERIAL REQUEST API ERROR:", error);
    return NextResponse.json(
      { error: "Failed load material request data" },
      { status: 500 }
    );
  }
}
