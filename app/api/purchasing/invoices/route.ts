export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getSheets, SHEET_ID } from "@/lib/googleSheets";

const TAB_INV = (process.env.GS_TAB_INVOICE || "INVOICE_VERIFY").trim();
const TAB_PO = (process.env.GS_TAB_PO || "PO_REGISTER").trim();
const TAB_LOG = (process.env.GS_TAB_LOGISTIK || "LOGISTIK").trim();
const TAB_VENDOR = (process.env.GS_TAB_VENDOR || "MASTER_VENDOR").trim();

type MatchStatus =
  | "PENDING_GR"
  | "MATCHED"
  | "MISMATCH"
  | "ON_HOLD"
  | "READY_AP"
  | "REJECTED";

function safeStr(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

function normPo(v: unknown): string {
  return safeStr(v).trim().toUpperCase().replace(/\s+/g, "");
}

function normKey(v: unknown): string {
  return safeStr(v).trim().toUpperCase();
}

function toNum(v: unknown, fallback = 0): number {
  if (typeof v === "number") return Number.isFinite(v) ? v : fallback;
  const cleaned = safeStr(v).replace(/[^\d.-]/g, "");
  if (!cleaned) return fallback;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : fallback;
}

async function safeGetValues(
  sheets: ReturnType<typeof getSheets>,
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

function evaluate3WayMatch(params: {
  nilaiInvoice: number;
  totalPo: number;
  sisaPoSebelumnya: number;
  qtyInvoice?: number;
  statusTerima: string;
  qtyTerima: number;
  qtyPo: number;
  noFakturPajak: string;
  fakturPajakStatus?: string; // DITERIMA | BELUM_TERSEDIA | TIDAK_WAJIB
  manualStatus?: string;
}): { status_3way: MatchStatus; catatan_selisih: string; selisih_rp: number } {
  const targetPo =
    params.sisaPoSebelumnya > 0 ? params.sisaPoSebelumnya : params.totalPo;
  const selisih_rp = Math.round(params.nilaiInvoice - targetPo);

  const st = params.statusTerima.toUpperCase();
  const hasGr =
    st.includes("DITERIMA") ||
    st.includes("RECEIVED") ||
    st.includes("PARTIAL") ||
    st.includes("DONE") ||
    params.qtyTerima > 0;

  const notes: string[] = [];
  if (!hasGr) notes.push("Belum ada GR/SJ di LOGISTIK");

  if (
    params.qtyPo > 0 &&
    params.qtyTerima > 0 &&
    params.qtyTerima < params.qtyPo
  ) {
    notes.push(`Qty GR partial (${params.qtyTerima}/${params.qtyPo})`);
  }

  if (
    typeof params.qtyInvoice === "number" &&
    params.qtyInvoice > 0 &&
    hasGr &&
    params.qtyTerima > 0 &&
    params.qtyInvoice > params.qtyTerima
  ) {
    notes.push(
      `Over-billing qty: tagih ${params.qtyInvoice} > terima ${params.qtyTerima}`
    );
  }

  if (params.totalPo > 0 && Math.abs(selisih_rp) > 100) {
    notes.push(
      `Selisih nilai vs sisa PO: Rp ${selisih_rp.toLocaleString("id-ID")}`
    );
  }

  const fpStatus = safeStr(params.fakturPajakStatus).trim().toUpperCase();
  if (
    fpStatus !== "TIDAK_WAJIB" &&
    params.totalPo > 1_000_000 &&
    !params.noFakturPajak
  ) {
    notes.push("No. Faktur Pajak kosong");
  }

  const manual = safeStr(params.manualStatus).trim().toUpperCase();
  if (manual === "ON_HOLD") {
    return {
      status_3way: "ON_HOLD",
      catatan_selisih: notes.join(" · ") || "Ditahan untuk pemeriksaan",
      selisih_rp,
    };
  }
  if (manual === "REJECTED") {
    return {
      status_3way: "REJECTED",
      catatan_selisih: notes.join(" · ") || "Invoice ditolak",
      selisih_rp,
    };
  }
  if (manual === "READY_AP" && hasGr && notes.length === 0) {
    return {
      status_3way: "READY_AP",
      catatan_selisih: "Lolos 3-Way Match (Siap AP)",
      selisih_rp,
    };
  }
  if (!hasGr) {
    return {
      status_3way: "PENDING_GR",
      catatan_selisih: notes.join(" · "),
      selisih_rp,
    };
  }
  if (notes.length > 0) {
    return {
      status_3way: "MISMATCH",
      catatan_selisih: notes.join(" · "),
      selisih_rp,
    };
  }
  return {
    status_3way: "MATCHED",
    catatan_selisih: "PO, GR, dan Invoice cocok",
    selisih_rp,
  };
}

export async function GET() {
  try {
    if (!SHEET_ID) {
      return NextResponse.json(
        { error: "GS_SHEET_ID belum diatur." },
        { status: 500 }
      );
    }

    const sheets = getSheets();
    const [poRows, logRows, vendorRows, invRows] = await Promise.all([
      safeGetValues(sheets, SHEET_ID, `${TAB_PO}!A1:Q1000`),
      safeGetValues(sheets, SHEET_ID, `${TAB_LOG}!A1:K1000`),
      safeGetValues(sheets, SHEET_ID, `${TAB_VENDOR}!A1:Q500`),
      safeGetValues(sheets, SHEET_ID, `${TAB_INV}!A1:P1000`),
    ]);

    const vendorMap = new Map<string, string>();
    for (const r of vendorRows.slice(1)) {
      const id = safeStr(r?.[0]).trim();
      if (id) vendorMap.set(id, safeStr(r?.[1]).trim());
    }

    // Strict binding GR by no_po only (tanpa fallback mr_id/vendor)
    const logByPo = new Map<
      string,
      { no_sj: string; qty_terima: number; status_terima: string }
    >();
    for (const r of logRows.slice(1)) {
      const poKey = normPo(r?.[3]);
      if (!poKey) continue;
      const prev = logByPo.get(poKey);
      const qtyAdd = toNum(r?.[8], 0);
      if (!prev) {
        logByPo.set(poKey, {
          no_sj: safeStr(r?.[4]).trim(),
          qty_terima: qtyAdd,
          status_terima: safeStr(r?.[9]).trim(),
        });
      } else {
        logByPo.set(poKey, {
          no_sj: safeStr(r?.[4]).trim() || prev.no_sj,
          qty_terima: prev.qty_terima + qtyAdd,
          status_terima: safeStr(r?.[9]).trim() || prev.status_terima,
        });
      }
    }

    // Hitung total invoice aktif per PO untuk mendukung partial invoicing
    const invoicedSumByPo = new Map<string, number>();
    for (const r of invRows.slice(1)) {
      const poKey = normPo(r?.[4]);
      const st3Way = safeStr(r?.[10]).trim().toUpperCase();
      if (!poKey || st3Way === "REJECTED") continue;
      invoicedSumByPo.set(
        poKey,
        (invoicedSumByPo.get(poKey) ?? 0) + toNum(r?.[8], 0)
      );
    }

    const poList = poRows
      .slice(1)
      .map((r) => {
        const no_po = safeStr(r?.[0]).trim();
        const poKey = normPo(no_po);
        const mr_id = safeStr(r?.[2]).trim();
        const vendor_id = safeStr(r?.[4]).trim();
        const total_po = toNum(r?.[12], 0);
        const total_invoiced = invoicedSumByPo.get(poKey) ?? 0;
        const sisa_nilai_po = Math.max(0, total_po - total_invoiced);
        const logInfo = logByPo.get(poKey);

        return {
          no_po,
          mr_id,
          project_id: safeStr(r?.[3]).trim(),
          vendor_id,
          vendor_name: vendorMap.get(vendor_id) || vendor_id,
          qty_po: toNum(r?.[6], 0),
          harga_satuan: toNum(r?.[7], 0),
          total_po,
          total_invoiced,
          sisa_nilai_po,
          status_po: safeStr(r?.[14]).trim() || "SUBMITTED",
          no_sj: logInfo?.no_sj || "",
          qty_terima: logInfo?.qty_terima || 0,
          status_terima: logInfo?.status_terima || "Belum ada GR",
        };
      })
      .filter((p) => p.no_po);

    const poMap = new Map(poList.map((p) => [normPo(p.no_po), p]));

    const invoices = invRows
      .slice(1)
      .map((r, idx) => {
        const no_po = safeStr(r?.[4]).trim();
        const po = poMap.get(normPo(no_po));
        const vendor_id = safeStr(r?.[7]).trim() || po?.vendor_id || "";
        const nilai_invoice = toNum(r?.[8], 0);
        const no_faktur_pajak = safeStr(r?.[9]).trim();
        const saved3Way = safeStr(r?.[10]).trim().toUpperCase();
        const status_ap = safeStr(r?.[13]).trim() || "PENDING_AP";
        const total_po = po?.total_po ?? 0;
        const status_terima = po?.status_terima ?? "Belum ada GR";
        const qty_terima = po?.qty_terima ?? 0;
        const qty_po = po?.qty_po ?? 0;

        const evalRes = evaluate3WayMatch({
          nilaiInvoice: nilai_invoice,
          totalPo: total_po,
          sisaPoSebelumnya: total_po,
          statusTerima: status_terima,
          qtyTerima: qty_terima,
          qtyPo: qty_po,
          noFakturPajak: no_faktur_pajak,
          manualStatus: saved3Way,
        });

        return {
          rowNumber: idx + 2,
          invoice_id: safeStr(r?.[0]).trim(),
          no_invoice: safeStr(r?.[1]).trim(),
          tgl_invoice: safeStr(r?.[2]).trim(),
          jatuh_tempo: safeStr(r?.[3]).trim(),
          no_po,
          mr_id: safeStr(r?.[5]).trim() || po?.mr_id || "",
          project_id: safeStr(r?.[6]).trim() || po?.project_id || "",
          vendor_id,
          vendor_name: vendorMap.get(vendor_id) || vendor_id,
          nilai_invoice,
          total_po,
          harga_satuan: po?.harga_satuan ?? 0,
          selisih_rp: evalRes.selisih_rp,
          no_sj: po?.no_sj || "",
          qty_po,
          qty_terima,
          status_terima,
          no_faktur_pajak,
          status_3way: saved3Way || evalRes.status_3way,
          catatan_selisih: safeStr(r?.[11]).trim() || evalRes.catatan_selisih,
          file_url: safeStr(r?.[12]).trim(),
          status_ap,
          verified_at: safeStr(r?.[14]).trim(),
          created_at: safeStr(r?.[15]).trim(),
        };
      })
      .filter((i) => i.invoice_id || i.no_invoice || i.no_po);

    return NextResponse.json({
      tab_invoice: TAB_INV,
      poList,
      invoices: invoices.reverse(),
    });
  } catch (err) {
    console.error("INVOICES GET ERROR:", err);
    return NextResponse.json(
      { error: "Gagal memuat data Invoice Verification." },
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

    const body = await req.json();
    const no_invoice = safeStr(body?.no_invoice).trim();
    const no_po = safeStr(body?.no_po).trim();
    const nilai_invoice = toNum(body?.nilai_invoice, -1);
    const qty_invoice =
      body?.qty_invoice != null && body?.qty_invoice !== ""
        ? toNum(body.qty_invoice, 0)
        : undefined;

    if (!no_invoice || !no_po || nilai_invoice < 0) {
      return NextResponse.json(
        { error: "no_invoice, no_po, dan nilai_invoice wajib diisi." },
        { status: 400 }
      );
    }

    const sheets = getSheets();
    const [poRows, logRows, invRows] = await Promise.all([
      safeGetValues(sheets, SHEET_ID, `${TAB_PO}!A1:Q1000`),
      safeGetValues(sheets, SHEET_ID, `${TAB_LOG}!A1:K1000`),
      safeGetValues(sheets, SHEET_ID, `${TAB_INV}!A1:P1000`),
    ]);

    const poKey = normPo(no_po);
    const poRow = poRows.slice(1).find((r) => normPo(r?.[0]) === poKey);
    if (!poRow) {
      return NextResponse.json(
        { error: `PO ${no_po} tidak ditemukan di ${TAB_PO}.` },
        { status: 404 }
      );
    }

    const total_po = toNum(poRow[12], 0);
    const qty_po = toNum(poRow[6], 0);
    const mr_id = safeStr(poRow[2]).trim();
    const project_id = safeStr(poRow[3]).trim();
    const vendor_id = safeStr(poRow[4]).trim();

    // Duplicate invoice prevention (vendor_id + no_invoice)
    const invKey = normKey(no_invoice);
    const vendorKey = normKey(vendor_id);
    const isDuplicate = invRows.slice(1).some((r) => {
      const existingInv = normKey(r?.[1]);
      const existingVendor = normKey(r?.[7]);
      const existingStatus = normKey(r?.[10]);
      return (
        existingInv === invKey &&
        existingVendor === vendorKey &&
        existingStatus !== "REJECTED"
      );
    });
    if (isDuplicate) {
      return NextResponse.json(
        {
          error: `Invoice "${no_invoice}" untuk vendor ${vendor_id} sudah pernah dicatat (duplikat).`,
        },
        { status: 409 }
      );
    }

    // Strict binding GR by no_po only
    const matchedLogs = logRows.slice(1).filter((r) => normPo(r?.[3]) === poKey);
    const qty_terima = matchedLogs.reduce((acc, r) => acc + toNum(r?.[8], 0), 0);
    const lastLog = matchedLogs[matchedLogs.length - 1];
    const no_sj = lastLog ? safeStr(lastLog[4]).trim() : "";
    const status_terima = lastLog
      ? safeStr(lastLog[9]).trim()
      : "Belum ada GR";

    // Hitung sisa nilai PO sebelum invoice ini
    const prevInvoiced = invRows.slice(1).reduce((acc, r) => {
      if (normPo(r?.[4]) !== poKey) return acc;
      if (normKey(r?.[10]) === "REJECTED") return acc;
      return acc + toNum(r?.[8], 0);
    }, 0);
    const sisaPoSebelumnya = Math.max(0, total_po - prevInvoiced);

    const no_faktur_pajak = safeStr(body?.no_faktur_pajak).trim();
    const faktur_pajak_status = safeStr(body?.faktur_pajak_status).trim();
    const evalRes = evaluate3WayMatch({
      nilaiInvoice: nilai_invoice,
      totalPo: total_po,
      sisaPoSebelumnya,
      qtyInvoice: qty_invoice,
      statusTerima: status_terima,
      qtyTerima: qty_terima,
      qtyPo: qty_po,
      noFakturPajak: no_faktur_pajak,
      fakturPajakStatus: faktur_pajak_status,
    });

    const seq = invRows.length;
    const now = new Date();
    const invoice_id = `INV-${now
      .toISOString()
      .slice(0, 10)
      .replace(/-/g, "")}-${String(seq).padStart(3, "0")}`;
    const tgl_invoice =
      safeStr(body?.tgl_invoice).trim() || now.toISOString().slice(0, 10);
    const jatuh_tempo = safeStr(body?.jatuh_tempo).trim();
    const file_url = safeStr(body?.file_url).trim();
    const catatan = safeStr(body?.catatan).trim();
    const catatan_final = catatan
      ? `${evalRes.catatan_selisih} | ${catatan}`
      : evalRes.catatan_selisih;

    const rowValues = [
      invoice_id,
      no_invoice,
      tgl_invoice,
      jatuh_tempo,
      no_po,
      mr_id,
      project_id,
      vendor_id,
      nilai_invoice,
      no_faktur_pajak,
      evalRes.status_3way,
      catatan_final,
      file_url,
      "PENDING_AP",
      "",
      now.toISOString(),
    ];

    await sheets.spreadsheets.values.append({
      spreadsheetId: SHEET_ID,
      range: `${TAB_INV}!A:P`,
      valueInputOption: "USER_ENTERED",
      insertDataOption: "INSERT_ROWS",
      requestBody: { values: [rowValues] },
    });

    return NextResponse.json(
      {
        ok: true,
        invoice_id,
        status_3way: evalRes.status_3way,
        selisih_rp: evalRes.selisih_rp,
        po_snapshot: {
          no_po,
          mr_id,
          project_id,
          vendor_id,
          qty_po,
          total_po,
          sisa_po_sebelumnya: sisaPoSebelumnya,
        },
        gr_snapshot: { no_sj, qty_terima, status_terima },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("INVOICES POST ERROR:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan invoice." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    if (!SHEET_ID) {
      return NextResponse.json(
        { error: "GS_SHEET_ID belum diatur." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const rowNumber = Number(body?.rowNumber);
    const action = safeStr(body?.action).trim().toUpperCase(); // APPROVE_AP | HOLD | REJECT
    const catatan = safeStr(body?.catatan).trim();

    if (!Number.isInteger(rowNumber) || rowNumber < 2) {
      return NextResponse.json(
        { error: "rowNumber tidak valid." },
        { status: 400 }
      );
    }

    const sheets = getSheets();
    const readRes = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: `${TAB_INV}!A${rowNumber}:P${rowNumber}`,
    });
    const row = readRes.data.values?.[0];
    if (!row || row.length === 0) {
      return NextResponse.json(
        { error: "Baris invoice tidak ditemukan." },
        { status: 404 }
      );
    }

    const current3Way = safeStr(row[10]).trim().toUpperCase();
    const existingNote = safeStr(row[11]).trim();
    const existingFile = safeStr(row[12]).trim();

    if (action === "APPROVE_AP") {
      if (current3Way !== "MATCHED") {
        return NextResponse.json(
          {
            error: `Hanya invoice berstatus MATCHED yang boleh dikirim ke Finance AP (status saat ini: ${current3Way}).`,
          },
          { status: 400 }
        );
      }
      const verifiedAt = new Date().toISOString();
      await sheets.spreadsheets.values.update({
        spreadsheetId: SHEET_ID,
        range: `${TAB_INV}!K${rowNumber}:O${rowNumber}`,
        valueInputOption: "USER_ENTERED",
        requestBody: {
          values: [
            [
              "READY_AP",
              existingNote,
              existingFile,
              "READY_FOR_PAYMENT",
              verifiedAt,
            ],
          ],
        },
      });
      return NextResponse.json({
        ok: true,
        status_3way: "READY_AP",
        status_ap: "READY_FOR_PAYMENT",
      });
    }

    if (action === "REJECT") {
      if (!catatan) {
        return NextResponse.json(
          { error: "Alasan penolakan (catatan) wajib diisi." },
          { status: 400 }
        );
      }
      await sheets.spreadsheets.values.update({
        spreadsheetId: SHEET_ID,
        range: `${TAB_INV}!K${rowNumber}:N${rowNumber}`,
        valueInputOption: "USER_ENTERED",
        requestBody: {
          values: [["REJECTED", catatan, existingFile, "REJECTED"]],
        },
      });
      return NextResponse.json({
        ok: true,
        status_3way: "REJECTED",
        status_ap: "REJECTED",
      });
    }

    // Default: HOLD / HOLD_MISMATCH
    const holdNote = catatan || existingNote || "Ditahan untuk pemeriksaan";
    await sheets.spreadsheets.values.update({
      spreadsheetId: SHEET_ID,
      range: `${TAB_INV}!K${rowNumber}:N${rowNumber}`,
      valueInputOption: "USER_ENTERED",
      requestBody: {
        values: [["ON_HOLD", holdNote, existingFile, "HOLD_AP"]],
      },
    });
    return NextResponse.json({
      ok: true,
      status_3way: "ON_HOLD",
      status_ap: "HOLD_AP",
    });
  } catch (err) {
    console.error("INVOICES PATCH ERROR:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui status verifikasi invoice." },
      { status: 500 }
    );
  }
}
