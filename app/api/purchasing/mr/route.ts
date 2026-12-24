export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";

const RANGE = "MATERIAL_REQUESTS!A1:L1000";

function safeStr(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

function getSheetsClient(writable: boolean) {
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
    scopes: [
      writable
        ? "https://www.googleapis.com/auth/spreadsheets"
        : "https://www.googleapis.com/auth/spreadsheets.readonly",
    ],
  });

  return google.sheets({ version: "v4", auth });
}

async function safeGetValues(
  sheets: ReturnType<typeof google.sheets>,
  spreadsheetId: string,
  range: string
) {
  try {
    const res = await sheets.spreadsheets.values.get({ spreadsheetId, range });
    return res.data.values ?? [];
  } catch {
    return [];
  }
}

function generateNextMrId(existingIds: string[], dateStr: string): string {
  const compact = dateStr.replace(/[^0-9]/g, "");
  const yyyymm = compact.length >= 6 ? compact.slice(0, 6) : "202612";
  let maxNum = 0;

  for (const id of existingIds) {
    const match = id.match(/^MR-(?:\d{6}-)?(\d+)$/i);
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) maxNum = n;
    }
  }

  return `MR-${yyyymm}-${String(maxNum + 1).padStart(3, "0")}`;
}

export async function GET() {
  try {
    const sheetId = process.env.GS_SHEET_ID;
    if (!sheetId) {
      return NextResponse.json(
        { error: "Environment GS_SHEET_ID belum diatur." },
        { status: 500 }
      );
    }

    const sheets = getSheetsClient(false);
    const [mrRows, logRows, projectRows] = await Promise.all([
      safeGetValues(sheets, sheetId, RANGE),
      safeGetValues(sheets, sheetId, "LOGISTIK!A1:K1000"),
      safeGetValues(sheets, sheetId, "MASTER_PROYEK!A1:E200"),
    ]);

    const poByMr = new Map<string, { no_po: string; status_terima: string }>();
    for (const r of logRows.slice(1)) {
      const mrId = safeStr(r?.[1]).trim();
      const noPo = safeStr(r?.[3]).trim();
      const statusTerima = safeStr(r?.[9]).trim();
      if (mrId && !poByMr.has(mrId)) {
        poByMr.set(mrId, { no_po: noPo, status_terima: statusTerima });
      }
    }

    const projectSet = new Set<string>();
    for (const r of projectRows.slice(1)) {
      const code = safeStr(r?.[0]).trim();
      if (code) projectSet.add(code);
    }

    const items = mrRows
      .slice(1)
      .map((r, idx) => {
        const mr_id = safeStr(r?.[0]).trim();
        const project_id = safeStr(r?.[2]).trim();
        if (project_id) projectSet.add(project_id);
        const linked = poByMr.get(mr_id);

        return {
          rowNumber: idx + 2,
          mr_id,
          tanggal: safeStr(r?.[1]).trim(),
          project_id,
          nama_item: safeStr(r?.[3]).trim(),
          qty: safeStr(r?.[4]).trim(),
          satuan: safeStr(r?.[5]).trim(),
          prioritas: safeStr(r?.[6]).trim() || "NORMAL",
          status: safeStr(r?.[7]).trim() || "PENDING",
          no_po: linked?.no_po || "",
          status_terima: linked?.status_terima || "",
        };
      })
      .filter((m) => m.mr_id || m.nama_item);

    return NextResponse.json({
      items: items.reverse(),
      projects: Array.from(projectSet).sort((a, b) => a.localeCompare(b, "id")),
    });
  } catch (err) {
    console.error("MR GET ERROR:", err);
    return NextResponse.json(
      { error: "Gagal mengambil data MATERIAL_REQUESTS." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const sheetId = process.env.GS_SHEET_ID;
    if (!sheetId) {
      return NextResponse.json(
        { error: "Environment GS_SHEET_ID belum diatur." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const project_id = safeStr(body?.project_id).trim();
    const nama_item = safeStr(body?.nama_item).trim();
    const qtyNum = Number(body?.qty);
    const satuan = safeStr(body?.satuan).trim() || "UNIT";
    const prioritas = safeStr(body?.prioritas).trim().toUpperCase() || "NORMAL";
    const tanggal =
      safeStr(body?.tanggal).trim() || new Date().toISOString().slice(0, 10);

    if (!project_id || !nama_item) {
      return NextResponse.json(
        { error: "project_id dan nama_item wajib diisi." },
        { status: 400 }
      );
    }
    if (Number.isNaN(qtyNum) || qtyNum <= 0) {
      return NextResponse.json(
        { error: "qty harus lebih dari 0." },
        { status: 400 }
      );
    }

    const sheets = getSheetsClient(true);
    const existingRes = await safeGetValues(
      sheets,
      sheetId,
      "MATERIAL_REQUESTS!A2:A1000"
    );
    const existingIds = existingRes.map((r) => safeStr(r?.[0]).trim());
    const mr_id =
      safeStr(body?.mr_id).trim() || generateNextMrId(existingIds, tanggal);

    const rowValues = [
      mr_id,
      tanggal,
      project_id,
      nama_item,
      qtyNum,
      satuan,
      prioritas,
      "PENDING",
    ];

    await sheets.spreadsheets.values.append({
      spreadsheetId: sheetId,
      range: "MATERIAL_REQUESTS!A:H",
      valueInputOption: "USER_ENTERED",
      requestBody: { values: [rowValues] },
    });

    return NextResponse.json({ ok: true, mr_id }, { status: 201 });
  } catch (err) {
    console.error("MR POST ERROR:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Gagal menyimpan Material Request.",
      },
      { status: 500 }
    );
  }
}
