import { NextRequest, NextResponse } from "next/server";
import { getSheets, SHEET_ID } from "@/lib/googleSheets";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TAB_MR = process.env.GS_TAB_MR || "MATERIAL_REQUESTS";
const TAB_LOGISTIK = process.env.GS_TAB_LOGISTIK || "LOGISTIK";
const TAB_PROJECTS = process.env.GS_TAB_PROJECTS || "PROJECTS";
const TAB_PROJECTS_FALLBACK = "MASTER_PROYEK";

function safeStr(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

function normalizeHeader(h: unknown): string {
  return safeStr(h)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

function formatYmd(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function buildNextMrId(existingIds: string[], dateStr: string): string {
  const compactDate = dateStr.replace(/[^0-9]/g, "").slice(0, 8);
  const yymmdd =
    compactDate.length === 8
      ? compactDate.slice(2)
      : formatYmd().replace(/-/g, "").slice(2);

  const prefix = `MR-${yymmdd}-`;
  let maxSeq = 0;
  for (const raw of existingIds) {
    const id = safeStr(raw).trim().toUpperCase();
    if (!id.startsWith(prefix)) continue;
    const seqPart = id.slice(prefix.length);
    const n = Number(seqPart);
    if (Number.isInteger(n) && n > maxSeq) maxSeq = n;
  }
  return `${prefix}${String(maxSeq + 1).padStart(3, "0")}`;
}

async function safeGetValues(
  sheets: ReturnType<typeof getSheets>,
  spreadsheetId: string,
  range: string
): Promise<string[][]> {
  try {
    const res = await sheets.spreadsheets.values.get({ spreadsheetId, range });
    return (res.data.values ?? []) as string[][];
  } catch {
    return [];
  }
}

export async function GET(req: NextRequest) {
  try {
    if (!SHEET_ID) {
      return NextResponse.json(
        { error: "GS_SHEET_ID belum diatur." },
        { status: 500 }
      );
    }

    const { searchParams } = new URL(req.url);
    const projectFilter = safeStr(searchParams.get("project_id")).trim();
    const statusFilter = safeStr(searchParams.get("status")).trim().toUpperCase();

    const sheets = getSheets();
    const [mrRows, logRows, projRowsPrimary] = await Promise.all([
      safeGetValues(sheets, SHEET_ID, `${TAB_MR}!A1:L2000`),
      safeGetValues(sheets, SHEET_ID, `${TAB_LOGISTIK}!A1:K2000`),
      safeGetValues(sheets, SHEET_ID, `${TAB_PROJECTS}!A1:E200`),
    ]);

    const projRows =
      projRowsPrimary.length > 1
        ? projRowsPrimary
        : await safeGetValues(sheets, SHEET_ID, `${TAB_PROJECTS_FALLBACK}!A1:E200`);

    // Map LOGISTIK by mr_id (kolom B = mr_id, D = no_po, J = status_terima)
    const logMap = new Map<string, { no_po: string; status_terima: string }>();
    for (let i = 1; i < logRows.length; i++) {
      const r = logRows[i] ?? [];
      const mrId = safeStr(r[1]).trim();
      if (!mrId) continue;
      const prev = logMap.get(mrId);
      const noPo = safeStr(r[3]).trim();
      const statusTerima = safeStr(r[9]).trim();
      logMap.set(mrId, {
        no_po: noPo || prev?.no_po || "",
        status_terima: statusTerima || prev?.status_terima || "",
      });
    }

    const projectSet = new Set<string>();
    const projectNames: Record<string, string> = {};
    for (let i = 1; i < projRows.length; i++) {
      const r = projRows[i] ?? [];
      const code = safeStr(r[0]).trim();
      const name = safeStr(r[1]).trim();
      if (code) {
        projectSet.add(code);
        if (name) projectNames[code] = name;
      }
    }

    const items = [];
    for (let i = 1; i < mrRows.length; i++) {
      const r = mrRows[i] ?? [];
      const mrId = safeStr(r[0]).trim();
      const tanggal = safeStr(r[1]).trim();
      const projectId = safeStr(r[2]).trim();
      const namaItem = safeStr(r[3]).trim();
      if (!mrId && !projectId && !namaItem) continue;

      if (projectId) projectSet.add(projectId);

      const qty = safeStr(r[4]).trim();
      const satuan = safeStr(r[5]).trim() || "UNIT";
      const prioritas = safeStr(r[6]).trim() || "NORMAL";
      const status = safeStr(r[7]).trim() || "PENDING";
      const requester = safeStr(r[8]).trim();
      const tglDibutuhkan = safeStr(r[9]).trim();
      const fileUrl = safeStr(r[10]).trim();
      const catatan = safeStr(r[11]).trim();

      if (projectFilter && projectFilter !== "ALL" && projectId !== projectFilter) {
        continue;
      }
      if (statusFilter && statusFilter !== "ALL" && status.toUpperCase() !== statusFilter) {
        continue;
      }

      const logInfo = logMap.get(mrId);

      items.push({
        rowNumber: i + 1,
        mr_id: mrId,
        tanggal,
        project_id: projectId,
        project_name: projectNames[projectId] || "",
        nama_item: namaItem,
        qty,
        satuan,
        prioritas,
        status,
        requester,
        tgl_dibutuhkan: tglDibutuhkan,
        file_url: fileUrl,
        catatan,
        no_po: logInfo?.no_po || "",
        status_terima: logInfo?.status_terima || "",
      });
    }

    // Jika header baris 1 punya nama kolom berbeda, tetap aman (tidak crash)
    const headers = (mrRows[0] ?? []).map(normalizeHeader);
    void headers;

    const projects = Array.from(projectSet).sort((a, b) => a.localeCompare(b, "id"));

    return NextResponse.json({
      items,
      projects,
      projectNames,
      total: items.length,
    });
  } catch (err) {
    console.error("MR GET ERROR:", err);
    return NextResponse.json(
      { error: "Gagal memuat data Material Request." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!SHEET_ID) {
      return NextResponse.json(
        { error: "GS_SHEET_ID belum diatur." },
        { status: 500 }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
    }

    const tanggal = safeStr(body.tanggal).trim() || formatYmd();
    const projectId = safeStr(body.project_id).trim();
    const namaItem = safeStr(body.nama_item).trim();
    const qtyNum = Number(body.qty);
    const satuan = safeStr(body.satuan).trim() || "UNIT";
    const prioritas = safeStr(body.prioritas).trim().toUpperCase() || "NORMAL";
    const requester = safeStr(body.requester).trim();
    const tglDibutuhkan = safeStr(body.tgl_dibutuhkan).trim();
    const fileUrl = safeStr(body.file_url).trim();
    const catatan = safeStr(body.catatan).trim();

    if (!projectId || !namaItem) {
      return NextResponse.json(
        { error: "Kode proyek dan nama item wajib diisi." },
        { status: 400 }
      );
    }
    if (!Number.isFinite(qtyNum) || qtyNum <= 0) {
      return NextResponse.json(
        { error: "Qty harus berupa angka lebih dari 0." },
        { status: 400 }
      );
    }

    const sheets = getSheets();
    const existingIds = await safeGetValues(sheets, SHEET_ID, `${TAB_MR}!A2:A2000`);
    const mrId = buildNextMrId(
      existingIds.map((r) => r?.[0] ?? ""),
      tanggal
    );

    const status = "PENDING";
    const rowValues = [
      mrId,
      tanggal,
      projectId,
      namaItem,
      qtyNum,
      satuan,
      prioritas,
      status,
      requester,
      tglDibutuhkan,
      fileUrl,
      catatan,
    ];

    await sheets.spreadsheets.values.append({
      spreadsheetId: SHEET_ID,
      range: `${TAB_MR}!A:L`,
      valueInputOption: "USER_ENTERED",
      insertDataOption: "INSERT_ROWS",
      requestBody: {
        values: [rowValues],
      },
    });

    return NextResponse.json(
      {
        ok: true,
        mr_id: mrId,
        item: {
          mr_id: mrId,
          tanggal,
          project_id: projectId,
          nama_item: namaItem,
          qty: String(qtyNum),
          satuan,
          prioritas,
          status,
          requester,
          tgl_dibutuhkan: tglDibutuhkan,
          file_url: fileUrl,
          catatan,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("MR POST ERROR:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan Material Request." },
      { status: 500 }
    );
  }
}
