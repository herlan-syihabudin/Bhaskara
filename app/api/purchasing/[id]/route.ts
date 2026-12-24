export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";
import type {
  MaterialRequestDetailResponse,
  MaterialRequestRow,
} from "@/lib/types/purchasing";

const TAB_NAME = "MATERIAL_REQUESTS";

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

function safeDecode(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function findColIndex(
  headers: string[],
  candidates: string[],
  fallback: number
): number {
  const normalized = headers.map((h) => h.trim().toLowerCase());
  for (const name of candidates) {
    const idx = normalized.indexOf(name.toLowerCase());
    if (idx !== -1) return idx;
  }
  return fallback;
}

function classifyStatus(
  rawStatus: string
): "RECEIVED" | "ORDERED" | "PENDING" {
  const s = rawStatus.trim().toUpperCase();
  if (
    s === "RECEIVED" ||
    s === "DONE" ||
    s === "SELESAI" ||
    s === "CLOSED" ||
    s === "LUNAS"
  ) {
    return "RECEIVED";
  }
  if (
    s === "ORDERED" ||
    s === "APPROVED" ||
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

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const sheetId = process.env.GS_SHEET_ID;
    if (!sheetId) {
      return NextResponse.json(
        { error: "Environment GS_SHEET_ID belum diatur." },
        { status: 500 }
      );
    }

    const { id } = await context.params;
    const targetProjectId = safeDecode(id).trim();
    const sheets = getSheetsClient();

    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: `${TAB_NAME}!A1:Z`,
    });

    const values = res.data.values ?? [];
    if (values.length === 0) {
      const empty: MaterialRequestDetailResponse = {
        project_id: targetProjectId,
        headers: [],
        totalItem: 0,
        summary: {
          received: 0,
          ordered: 0,
          pending: 0,
          progressPercent: 0,
          status: "PENDING",
        },
        items: [],
      };
      return NextResponse.json(empty);
    }

    const [headerRow, ...dataRows] = values;
    const maxCols = headerRow.length;
    const headers = headerRow.map((h, i) => {
      const label = String(h ?? "").trim();
      return label || `Kolom ${i + 1}`;
    });

    const idxMrId = findColIndex(headers, ["mr_id", "req_id", "id"], 0);
    const idxProjectId = findColIndex(headers, ["project_id", "kode_proyek"], 2);
    const idxStatus = findColIndex(headers, ["status"], 7);

    const items: MaterialRequestRow[] = [];
    let received = 0;
    let ordered = 0;
    let pending = 0;

    dataRows.forEach((row, idx) => {
      const projectId = String(row[idxProjectId] ?? "").trim();
      if (!projectId) return;
      if (projectId.toLowerCase() !== targetProjectId.toLowerCase()) return;

      const reqId = String(row[idxMrId] ?? "").trim() || `BARIS-${idx + 2}`;
      const rawStatus = String(row[idxStatus] ?? "").trim() || "PENDING";
      const bucket = classifyStatus(rawStatus);

      if (bucket === "RECEIVED") received += 1;
      else if (bucket === "ORDERED") ordered += 1;
      else pending += 1;

      const fields: Record<string, string> = {};
      for (let col = 0; col < maxCols; col++) {
        fields[headers[col]] = String(row[col] ?? "").trim();
      }

      items.push({
        rowNumber: idx + 2,
        req_id: reqId,
        project_id: projectId,
        status: rawStatus.toUpperCase(),
        fields,
      });
    });

    const totalItem = items.length;
    const progressPercent =
      totalItem > 0 ? Number(((received / totalItem) * 100).toFixed(1)) : 0;

    const status =
      totalItem > 0 && received === totalItem
        ? "DONE"
        : received > 0
        ? "PARTIAL"
        : ordered > 0
        ? "ORDERED"
        : "PENDING";

    const payload: MaterialRequestDetailResponse = {
      project_id: targetProjectId,
      headers,
      totalItem,
      summary: { received, ordered, pending, progressPercent, status },
      items,
    };

    return NextResponse.json(payload);
  } catch (err) {
    console.error("PURCHASING DETAIL ERROR:", err);
    return NextResponse.json(
      { error: "Gagal mengambil detail Material Request proyek." },
      { status: 500 }
    );
  }
}
