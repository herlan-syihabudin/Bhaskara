export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSheets, SHEET_ID } from "@/lib/googleSheets";

const PR_TAB = process.env.GS_TAB_PR || "PR_REGISTER";
const MR_TAB = process.env.GS_TAB_MR || "MATERIAL_REQUESTS";

const CreatePrSchema = z.object({
  mr_ids: z.array(z.string().trim().min(1)).min(1, "Pilih minimal 1 MR"),
  project_id: z.string().trim().min(1, "project_id wajib diisi"),
  // Opsional: bisa dikirim dari UI jika user ingin override kode_item / estimasi_harga_ref
  item_overrides: z
    .record(
      z.string(),
      z.object({
        kode_item: z.string().trim().optional(),
        estimasi_harga_ref: z.coerce.number().nonnegative().optional(),
      })
    )
    .optional(),
});

const PatchPrSchema = z.object({
  pr_id: z.string().trim().min(1),
  status: z.enum([
    "DRAFT",
    "SUBMITTED",
    "VERIFIED",
    "APPROVED",
    "REJECTED",
    "PO_ISSUED",
  ]),
  approved_by: z.string().trim().optional().default(""),
  verified_by: z.string().trim().optional().default(""),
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

function toNum(v: unknown): number {
  const n = Number(String(v ?? "").replace(/[^0-9.-]/g, ""));
  return Number.isFinite(n) ? n : 0;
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
        if (projectFilter && m.project_id.toLowerCase() !== projectFilter) {
          return false;
        }
        const st = m.status.toUpperCase();
        return !MR_EXCLUDED_STATUSES.includes(st);
      });

    let prTabMissing = false;
    const groupedMap = new Map<
      string,
      {
        pr_id: string;
        project_id: string;
        mr_id_list: string[];
        item_count: number;
        total_estimasi_ref: number;
        status: string;
        approved_by: string;
        approved_at: string;
        items: Array<{
          rowNumber: number;
          pr_id: string;
          mr_id: string;
          project_id: string;
          kode_item: string;
          nama_item: string;
          qty_pr: number;
          satuan: string;
          estimasi_harga_ref: number;
          status_pr: string;
          verified_by: string;
          verified_at: string;
        }>;
      }
    >();

    try {
      const prRes = await sheets.spreadsheets.values.get({
        spreadsheetId: SHEET_ID,
        range: `${PR_TAB}!A1:K1000`,
      });

      const rawPrRows = (prRes.data.values ?? []).slice(1);

      rawPrRows.forEach((r, i) => {
        const pr_id = safeStr(r?.[0]);
        if (!pr_id) return;

        const mr_id = safeStr(r?.[1]);
        const project_id = safeStr(r?.[2]);
        if (projectFilter && project_id.toLowerCase() !== projectFilter) {
          return;
        }

        const kode_item = safeStr(r?.[3]);
        const nama_item = safeStr(r?.[4]);
        const qty_pr = toNum(r?.[5]);
        const satuan = safeStr(r?.[6]);
        const estimasi_harga_ref = toNum(r?.[7]);
        const status_pr = safeStr(r?.[8]) || "SUBMITTED";
        const verified_by = safeStr(r?.[9]);
        const verified_at = safeStr(r?.[10]);

        const lineItem = {
          rowNumber: i + 2,
          pr_id,
          mr_id,
          project_id,
          kode_item,
          nama_item,
          qty_pr,
          satuan,
          estimasi_harga_ref,
          status_pr,
          verified_by,
          verified_at,
        };

        const existing = groupedMap.get(pr_id);
        if (!existing) {
          groupedMap.set(pr_id, {
            pr_id,
            project_id,
            mr_id_list: mr_id ? [mr_id] : [],
            item_count: 1,
            total_estimasi_ref: qty_pr * estimasi_harga_ref,
            status: status_pr,
            approved_by: verified_by,
            approved_at: verified_at,
            items: [lineItem],
          });
        } else {
          if (mr_id && !existing.mr_id_list.includes(mr_id)) {
            existing.mr_id_list.push(mr_id);
          }
          existing.item_count += 1;
          existing.total_estimasi_ref += qty_pr * estimasi_harga_ref;
          if (!existing.approved_by && verified_by) {
            existing.approved_by = verified_by;
          }
          if (!existing.approved_at && verified_at) {
            existing.approved_at = verified_at;
          }
          existing.items.push(lineItem);
        }
      });
    } catch {
      prTabMissing = true;
    }

    const prs = Array.from(groupedMap.values())
      .map((g) => ({
        rowNumber: g.items[0]?.rowNumber ?? 0,
        pr_id: g.pr_id,
        tanggal: g.approved_at ? g.approved_at.slice(0, 10) : "",
        project_id: g.project_id,
        mr_ids: g.mr_id_list.join(", "),
        item_count: String(g.item_count),
        prioritas: "NORMAL",
        status: g.status,
        requested_by: "Purchasing",
        approved_by: g.approved_by,
        approved_at: g.approved_at,
        total_estimasi_ref: g.total_estimasi_ref,
        catatan: "",
        items: g.items,
      }))
      .reverse();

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

    const { mr_ids, project_id, item_overrides } = parsed.data;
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
      project_id: string;
      nama_item: string;
      qty: number;
      satuan: string;
      status: string;
    }> = [];

    mrRows.forEach((r, idx) => {
      const id = safeStr(r?.[0]);
      if (id && mrSet.has(id.toUpperCase())) {
        matchedRows.push({
          rowNumber: idx + 2,
          mr_id: id,
          project_id: safeStr(r?.[2]) || project_id,
          nama_item: safeStr(r?.[3]),
          qty: toNum(r?.[4]),
          satuan: safeStr(r?.[5]),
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

    // Tulis per baris item sesuai header PR_REGISTER (A1:K1):
    // pr_id | mr_id | project_id | kode_item | nama_item | qty_pr | satuan | estimasi_harga_ref | status_pr | verified_by | verified_at
    const valuesToAppend = matchedRows.map((m) => {
      const ov = item_overrides?.[m.mr_id];
      return [
        prId,                           // A: pr_id
        m.mr_id,                        // B: mr_id
        m.project_id,                   // C: project_id
        ov?.kode_item ?? "",            // D: kode_item
        m.nama_item,                    // E: nama_item
        m.qty,                          // F: qty_pr
        m.satuan,                       // G: satuan
        ov?.estimasi_harga_ref ?? "",   // H: estimasi_harga_ref
        "SUBMITTED",                    // I: status_pr
        "",                             // J: verified_by
        "",                             // K: verified_at
      ];
    });

    await sheets.spreadsheets.values.append({
      spreadsheetId: SHEET_ID,
      range: `${PR_TAB}!A:K`,
      valueInputOption: "USER_ENTERED",
      insertDataOption: "INSERT_ROWS",
      requestBody: {
        values: valuesToAppend,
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
        inserted_rows: valuesToAppend.length,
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

    const { pr_id, status, approved_by, verified_by } = parsed.data;
    const actor = verified_by || approved_by;

    if ((status === "APPROVED" || status === "VERIFIED") && !actor) {
      return NextResponse.json(
        {
          error: "verified_by / approved_by wajib diisi saat menyetujui PR.",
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

    const matchedRowNumbers: number[] = [];
    rows.forEach((r, idx) => {
      if (
        idx > 0 &&
        safeStr(r?.[0]).toUpperCase() === pr_id.toUpperCase()
      ) {
        matchedRowNumbers.push(idx + 1);
      }
    });

    if (matchedRowNumbers.length === 0) {
      return NextResponse.json(
        { error: `PR ${pr_id} tidak ditemukan`, code: "NOT_FOUND" },
        { status: 404 }
      );
    }

    const nowIso = new Date().toISOString();

    // Update semua baris item dengan pr_id yang sama:
    // I: status_pr | J: verified_by | K: verified_at
    const data = matchedRowNumbers.flatMap((rowNumber) => [
      { range: `${PR_TAB}!I${rowNumber}`, values: [[status]] },
      {
        range: `${PR_TAB}!J${rowNumber}:K${rowNumber}`,
        values: [[actor, nowIso]],
      },
    ]);

    await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId: SHEET_ID,
      requestBody: { valueInputOption: "USER_ENTERED", data },
    });

    return NextResponse.json({
      ok: true,
      pr_id,
      status,
      updated_rows: matchedRowNumbers.length,
    });
  } catch (err) {
    console.error("PATCH /api/purchasing/pr error:", err);
    return NextResponse.json(
      { error: "Gagal update PR", code: "UNKNOWN" },
      { status: 500 }
    );
  }
}
