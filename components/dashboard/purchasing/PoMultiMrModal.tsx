"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Plus, X } from "lucide-react";
import {
  calcPoMulti,
  type PoLineInput,
  type TaxMode,
} from "@/lib/purchasing/poMultiCalc";

type MrRowLite = {
  rowNumber: number;
  mr_id: string;
  mr_line_id?: string;
  project_id: string;
  kode_item?: string;
  nama_item: string;
  spesifikasi?: string;
  satuan: string;
  qty_mr?: number;
  qty_sisa?: number;
  qty: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  projectId: string;
  mainMrId: string;
  mrGroups: Array<{
    mr_id: string;
    project_id: string;
    rows: MrRowLite[];
  }>;
  vendors: Array<{ vendor_id: string; nama_vendor: string }>;
  initialLines: PoLineInput[];
  initialVendorId?: string;
  formatRupiah: (n: number) => string;
  onSubmitted: () => Promise<void> | void;
};

function createRequestId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function PoMultiMrModal({
  open,
  onClose,
  projectId,
  mainMrId,
  mrGroups,
  vendors,
  initialLines,
  initialVendorId = "",
  formatRupiah,
  onSubmitted,
}: Props) {
  const [vendorId, setVendorId] = useState(initialVendorId);
  const [lines, setLines] = useState<PoLineInput[]>(initialLines);
  const [ongkir, setOngkir] = useState(0);
  const [overOrderAuthorized, setOverOrderAuthorized] = useState(false);
  const [overOrderReason, setOverOrderReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestIdRef = useRef<string>(createRequestId());

  useEffect(() => {
    if (!open) return;
    setVendorId(initialVendorId);
    setLines(initialLines);
    setOngkir(0);
    setOverOrderAuthorized(false);
    setOverOrderReason("");
    setError(null);
    requestIdRef.current = createRequestId();
  }, [open, projectId, mainMrId, initialVendorId, initialLines]);

  const calc = useMemo(() => calcPoMulti(lines, ongkir), [lines, ongkir]);

  if (!open) return null;

  function mergeMr(mrId: string) {
    const grp = mrGroups.find((g) => g.mr_id === mrId);
    if (!grp) return;
    if (projectId && grp.project_id !== projectId) {
      setError(
        `MR ${grp.mr_id} beda proyek (${grp.project_id} vs ${projectId}).`
      );
      return;
    }

    const missingLineId = grp.rows.some((r) => !String(r.mr_line_id || "").trim());
    if (missingLineId) {
      setError(
        `MR ${grp.mr_id} memiliki baris tanpa mr_line_id. Lengkapi data MR sebelum digabungkan ke PO.`
      );
      return;
    }

    setError(null);
    setLines((prev) => {
      const seen = new Set(
        prev.map((l) => `${l.mr_id.toUpperCase()}::${l.mr_line_id.toUpperCase()}`)
      );
      const added: PoLineInput[] = grp.rows
        .filter((r) => {
          const lineId = String(r.mr_line_id || "").trim();
          return !seen.has(`${r.mr_id.toUpperCase()}::${lineId.toUpperCase()}`);
        })
        .map((r, i) => {
          const q =
            typeof r.qty_sisa === "number" ? r.qty_sisa : Number(r.qty) || 1;
          const qMr =
            typeof r.qty_mr === "number" ? r.qty_mr : Number(r.qty) || q;
          return {
            id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
            mr_id: r.mr_id,
            mr_line_id: String(r.mr_line_id || "").trim(),
            mrRowNumber: r.rowNumber,
            kode_item: r.kode_item || "",
            nama_item: r.nama_item,
            spesifikasi: r.spesifikasi || "",
            satuan: r.satuan || "UNIT",
            qty_mr: qMr,
            qty_sisa: q,
            qty_po: q,
            harga_satuan: 0,
            diskon_rp: 0,
            tax_mode: "EXCLUDE_PPN" as TaxMode,
          };
        });
      return [...prev, ...added];
    });
  }

  async function submit(targetStatus: "DRAFT" | "PENDING_APPROVAL") {
    if (!vendorId) return setError("Pilih vendor terlebih dahulu.");
    if (lines.length === 0) return setError("Minimal 1 item PO.");
    if (lines.some((l) => !l.nama_item.trim() || l.qty_po <= 0)) {
      return setError("Setiap item wajib punya nama dan Qty PO > 0.");
    }
    if (lines.some((l) => !String(l.mr_line_id || "").trim())) {
      return setError(
        "Ada baris item tanpa mr_line_id. Pastikan seluruh item berasal dari baris MR yang valid."
      );
    }
    if (calc.hasOverOrder && (!overOrderAuthorized || overOrderReason.trim().length < 5)) {
      return setError("Over-order wajib centang otorisasi dan isi alasan minimal 5 karakter.");
    }

    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/purchasing/po", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          request_id: requestIdRef.current,
          action:
            targetStatus === "PENDING_APPROVAL" ? "SUBMIT_APPROVAL" : "DRAFT",
          mr_id: mainMrId,
          project_id: projectId,
          vendor_id: vendorId,
          ongkir: calc.ongkir,
          status_po: targetStatus,
          overOrderAuthorized,
          overOrderReason: overOrderReason.trim(),
          items: calc.lines.map((l) => ({
            mr_id: l.mr_id,
            mr_line_id: l.mr_line_id,
            mrRowNumber: l.mrRowNumber,
            kode_item: l.kode_item,
            nama_item: l.nama_item,
            spesifikasi: l.spesifikasi,
            satuan: l.satuan,
            qty_mr: l.qty_mr,
            qty_sisa: l.qty_sisa,
            qty_po: l.qty_po,
            harga_satuan: l.harga_satuan,
            diskon_rp: l.diskon_rp,
            tax_mode: l.tax_mode,
          })),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || "Gagal menyimpan PO Multi.");
      await onSubmitted();
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Terjadi kesalahan.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b pb-3">
          <h2 className="text-lg font-bold text-slate-900">
            PO Multi-MR · Proyek {projectId || "—"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {error}
          </div>
        )}

        <div className="mt-4 space-y-4 text-sm">
          <select
            value={vendorId}
            onChange={(e) => setVendorId(e.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 px-3"
          >
            <option value="">-- Pilih Vendor --</option>
            {vendors.map((v) => (
              <option key={v.vendor_id} value={v.vendor_id}>
                {v.vendor_id} — {v.nama_vendor}
              </option>
            ))}
          </select>

          <div className="flex flex-wrap gap-2">
            {mrGroups
              .filter((g) => g.mr_id !== mainMrId && g.project_id === projectId)
              .map((g) => (
                <button
                  key={g.mr_id}
                  type="button"
                  onClick={() => mergeMr(g.mr_id)}
                  className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700"
                >
                  <Plus className="mr-1 inline h-3 w-3" />
                  {g.mr_id} ({g.rows.length})
                </button>
              ))}
          </div>

          <div className="rounded-xl bg-slate-50 p-3 font-mono text-xs">
            DPP: {formatRupiah(calc.dppTotal)} · PPN: {formatRupiah(calc.ppnTotal)} ·
            Ongkir: {formatRupiah(calc.ongkir)} · Total:{" "}
            <strong className="text-indigo-700">
              {formatRupiah(calc.grandTotal)}
            </strong>
          </div>

          <div className="flex justify-end gap-2 border-t pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border px-4 py-2 text-xs"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void submit("DRAFT")}
              className="rounded-xl border px-4 py-2 text-xs font-semibold"
            >
              Simpan Draft
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void submit("PENDING_APPROVAL")}
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
            >
              Submit Approval
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
