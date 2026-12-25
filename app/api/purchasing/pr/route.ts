export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSheets, SHEET_ID } from "@/lib/googleSheets";

const MR_TAB = process.env.GS_TAB_MR || "MATERIAL_REQUESTS";
const PR_TAB = process.env.GS_TAB_PR || "PURCHASE_REQUISITIONS";

const CreatePrSchema = z.object({
  mr_ids: z.array(z.string().trim().min(1)).min(1, "Pilih minimal 1 MR"),
  project_id: z.string().trim().min(1, "project_id wajib diisi"),
  requested_by: z.string().trim().optional().default("Purchasing"),
  catatan: z.string().trim().optional().default(""),
  prioritas: z.enum(["LOW", "NORMAL", "URGENT"]).optional().default("NORMAL"),
});

const PatchPrSchema = z.object({
  pr_id: z.string().trim().min(1),
  status: z.enum(["DRAFT", "SUBMITTED", "APPROVED", "REJECTED", "PO_ISSUED"]),
  approved_by: z.string().trim().optional().default(""),
  catatan: z.string().trim().optional(),
});

const MR_EXCLUDED_STATUSES = [
  "ORDERED",
  "PO_ISSUED",
  "RECEIVED",
  "DONE",
  "CANCELLED",
  "PR_CREATED",
];

function safeStr(v: unknown): string {
  return typeof v === "string" ? v.trim() : v == null ? "" : String(v).trim();
}

function buildPrId(existingIds: string[]): string {
  const now = new Date();
  const ymd = now.toISOString().slice(2, 10).replace(/-/g, "");
  const prefix = `PR-${ymd}-`;
  let maxSeq = 0;
  for (const id of existingIds) {
    if (id.startsWith(prefix)) {
      const n = Number(id.slice(prefix.length));
      if (Number.isFinite(n) && n > maxSeq) maxSeq = n;
    }
  }
  return `${prefix}${String(maxSeq + 1).padStart(3, "0")}`;
}

export async function GET(req: NextRequest) {
  try {
    if (!SHEET_ID) {
      return NextResponse.json(
        { error: "GS_SHEET_ID belum diset", code: "MISSING_SHEET_ID" },
        { status: 500 }
      );
    }

    const projectFilter = safeStr(
      req.nextUrl.searchParams.get("project_id")
    ).toLowerCase();

    const sheets = getSheets();
    const mrRes = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: `${MR_TAB}!A1:L1000`,
    });
    const mrRows = (mrRes.data.values ?? []).slice(1);

    const eligibleMr = mrRows
      .map((r, i) => ({
        rowNumber: i + 2,
        mr_id: safeStr(r?.[0]),
        tanggal: safeStr(r?.[1]),
        project_id: safeStr(r?.[2]),
        nama_item: safeStr(r?.[3]),
        qty: safeStr(r?.[4]),
        satuan: safeStr(r?.[5]),
        prioritas: safeStr(r?.[6]) || "NORMAL",
        status: safeStr(r?.[7]) || "PENDING",
        requester: safeStr(r?.[8]),
        catatan: safeStr(r?.[11]),
      }))
      .filter((m) => {
        if (!m.mr_id) return false;
        if (
          projectFilter &&
          m.project_id.toLowerCase() !== projectFilter
        ) {
          return false;
        }
        const st = m.status.toUpperCase();
        return !MR_EXCLUDED_STATUSES.includes(st);
      });

    let prs: Array<Record<string, string | number>> = [];
    let prTabMissing = false;

    try {
      const prRes = await sheets.spreadsheets.values.get({
        spreadsheetId: SHEET_ID,
        range: `${PR_TAB}!A1:K1000`,
      });
      prs = (prRes.data.values ?? [])
        .slice(1)
        .map((r, i) => ({
          rowNumber: i + 2,
          pr_id: safeStr(r?.[0]),
          tanggal: safeStr(r?.[1]),
          project_id: safeStr(r?.[2]),
          mr_ids: safeStr(r?.[3]),
          item_count: safeStr(r?.[4]),
          prioritas: safeStr(r?.[5]),
          status: safeStr(r?.[6]),
          requested_by: safeStr(r?.[7]),
          approved_by: safeStr(r?.[8]),
          approved_at: safeStr(r?.[9]),
          catatan: safeStr(r?.[10]),
        }))
        .filter((p) => {
          if (!p.pr_id) return false;
          if (
            projectFilter &&
            String(p.project_id).toLowerCase() !== projectFilter
          ) {
            return false;
          }
          return true;
        });
    } catch {
      prTabMissing = true;
    }

    return NextResponse.json({ prs, eligibleMr, prTabMissing });
  } catch (err) {
    console.error("GET /api/purchasing/pr error:", err);
    return NextResponse.json(
      { error: "Gagal memuat data PR", code: "UNKNOWN" },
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
    const parsed = CreatePrSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Payload PR tidak valid",
          code: "VALIDATION_ERROR",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { mr_ids, project_id, requested_by, catatan, prioritas } =
      parsed.data;
    const mrSet = new Set(mr_ids.map((id) => id.toUpperCase()));

    const sheets = getSheets();
    const mrRes = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: `${MR_TAB}!A1:L1000`,
    });
    const mrRows = (mrRes.data.values ?? []).slice(1);

    const matchedRows: Array<{
      rowNumber: number;
      mr_id: string;
      status: string;
    }> = [];
    mrRows.forEach((r, idx) => {
      const id = safeStr(r?.[0]);
      if (id && mrSet.has(id.toUpperCase())) {
        matchedRows.push({
          rowNumber: idx + 2,
          mr_id: id,
          status: safeStr(r?.[7]).toUpperCase(),
        });
      }
    });

    if (matchedRows.length === 0) {
      return NextResponse.json(
        {
          error: "MR yang dipilih tidak ditemukan di MATERIAL_REQUESTS",
          code: "MR_NOT_FOUND",
        },
        { status: 404 }
      );
    }

    const alreadyPr = matchedRows.filter((m) =>
      MR_EXCLUDED_STATUSES.includes(m.status)
    );
    if (alreadyPr.length > 0) {
      return NextResponse.json(
        {
          error: "Sebagian MR sudah masuk PR atau sudah diproses.",
          code: "MR_ALREADY_PROCESSED",
          mr_ids: alreadyPr.map((m) => m.mr_id),
        },
        { status: 409 }
      );
    }

    let existingPrIds: string[] = [];
    try {
      const prRes = await sheets.spreadsheets.values.get({
        spreadsheetId: SHEET_ID,
        range: `${PR_TAB}!A2:A1000`,
      });
      existingPrIds = (prRes.data.values ?? []).map((r) => safeStr(r?.[0]));
    } catch {
      return NextResponse.json(
        {
          error: `Tab ${PR_TAB} belum ada di Google Sheets. Buat tab dengan header A1:K1 dulu.`,
          code: "PR_TAB_MISSING",
        },
        { status: 400 }
      );
    }

    const prId = buildPrId(existingPrIds);
    const today = new Date().toISOString().slice(0, 10);

    await sheets.spreadsheets.values.append({
      spreadsheetId: SHEET_ID,
      range: `${PR_TAB}!A:K`,
      valueInputOption: "USER_ENTERED",
      insertDataOption: "INSERT_ROWS",
      requestBody: {
        values: [
          [
            prId,
            today,
            project_id,
            matchedRows.map((m) => m.mr_id).join(", "),
            matchedRows.length,
            prioritas,
            "SUBMITTED",
            requested_by,
            "",
            "",
            catatan,
          ],
        ],
      },
    });

    const statusUpdates = matchedRows.map((m) => ({
      range: `${MR_TAB}!H${m.rowNumber}`,
      values: [["PR_CREATED"]],
    }));

    const catatanUpdates = matchedRows.map((m) => ({
      range: `${MR_TAB}!L${m.rowNumber}`,
      values: [[`Linked PR: ${prId}`]],
    }));

    await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId: SHEET_ID,
      requestBody: {
        valueInputOption: "USER_ENTERED",
        data: [...statusUpdates, ...catatanUpdates],
      },
    });

    return NextResponse.json(
      {
        ok: true,
        pr_id: prId,
        linked_mr: matchedRows.map((m) => m.mr_id),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/purchasing/pr error:", err);
    return NextResponse.json(
      { error: "Gagal membuat PR", code: "UNKNOWN" },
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
    const parsed = PatchPrSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Payload PATCH PR tidak valid",
          code: "VALIDATION_ERROR",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { pr_id, status, approved_by, catatan } = parsed.data;

    if (status === "APPROVED" && !approved_by) {
      return NextResponse.json(
        {
          error: "approved_by wajib diisi saat status APPROVED.",
          code: "APPROVED_BY_REQUIRED",
        },
        { status: 400 }
      );
    }

    const sheets = getSheets();
    const prRes = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: `${PR_TAB}!A1:K1000`,
    });
    const rows = prRes.data.values ?? [];
    const targetIdx = rows.findIndex(
      (r, idx) =>
        idx > 0 && safeStr(r?.[0]).toUpperCase() === pr_id.toUpperCase()
    );

    if (targetIdx === -1) {
      return NextResponse.json(
        { error: `PR ${pr_id} tidak ditemukan`, code: "NOT_FOUND" },
        { status: 404 }
      );
    }

    const rowNumber = targetIdx + 1;
    const current = rows[targetIdx] ?? [];
    const nowIso = new Date().toISOString();

    const data = [
      { range: `${PR_TAB}!G${rowNumber}`, values: [[status]] },
      {
        range: `${PR_TAB}!I${rowNumber}:J${rowNumber}`,
        values: [[approved_by || safeStr(current[8]), nowIso]],
      },
    ];

    if (catatan !== undefined) {
      data.push({ range: `${PR_TAB}!K${rowNumber}`, values: [[catatan]] });
    }

    await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId: SHEET_ID,
      requestBody: { valueInputOption: "USER_ENTERED", data },
    });

    return NextResponse.json({ ok: true, pr_id, status });
  } catch (err) {
    console.error("PATCH /api/purchasing/pr error:", err);
    return NextResponse.json(
      { error: "Gagal update PR", code: "UNKNOWN" },
      { status: 500 }
    );
  }
}
