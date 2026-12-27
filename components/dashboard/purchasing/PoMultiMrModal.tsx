"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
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

function toSafeNum(val: string, fallback = 0): number {
  const n = Number(String(val ?? "").replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) ? n : fallback;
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
    setLines(initialLines.map((l) => ({ ...l })));
    setOngkir(0);
    setOverOrderAuthorized(false);
    setOverOrderReason("");
    setError(null);
    requestIdRef.current = createRequestId();
  }, [open, projectId, mainMrId, initialVendorId, initialLines]);

  const calc = useMemo(() => calcPoMulti(lines, ongkir), [lines, ongkir]);

  if (!open) return null;

  function updateLine(
    id: string,
    patch: Partial<
      Pick<
        PoLineInput,
        | "nama_item"
        | "spesifikasi"
        | "satuan"
        | "qty_po"
        | "harga_satuan"
        | "diskon_rp"
        | "tax_mode"
      >
    >
  ) {
    setLines((prev) =>
      prev.map((l) => (l.id === id ? { ...l, ...patch } : l))
    );
  }

  function removeLine(id: string) {
    setLines((prev) => prev.filter((l) => l.id !== id));
  }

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
    if (
      calc.hasOverOrder &&
      (!overOrderAuthorized || overOrderReason.trim().length < 5)
    ) {
      return setError(
        "Over-order wajib centang otorisasi dan isi alasan minimal 5 karakter."
      );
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

  const mergeableGroups = mrGroups.filter(
    (g) => g.mr_id !== mainMrId && (!projectId || g.project_id === projectId)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Buat PO Multi-MR · Proyek {projectId || "—"}
            </h2>
            <p className="text-xs text-slate-500">
              MR Utama: <span className="font-mono">{mainMrId || "—"}</span> ·{" "}
              {lines.length} baris item
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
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
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Vendor
              </label>
              <select
                value={vendorId}
                onChange={(e) => setVendorId(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              >
                <option value="">-- Pilih Vendor --</option>
                {vendors.map((v) => (
                  <option key={v.vendor_id} value={v.vendor_id}>
                    {v.vendor_id} — {v.nama_vendor}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Ongkir (Rp)
              </label>
              <input
                type="number"
                min={0}
                value={ongkir}
                onChange={(e) => setOngkir(Math.max(0, toSafeNum(e.target.value)))}
                className="h-10 w-full rounded-xl border border-slate-200 px-3 font-mono text-sm"
              />
            </div>
          </div>

          {mergeableGroups.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-600">
                Gabungkan MR lain di proyek yang sama:
              </p>
              <div className="flex flex-wrap gap-2">
                {mergeableGroups.map((g) => (
                  <button
                    key={g.mr_id}
                    type="button"
                    onClick={() => mergeMr(g.mr_id)}
                    className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                  >
                    <Plus className="mr-1 inline h-3 w-3" />
                    {g.mr_id} ({g.rows.length})
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[880px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                  <th className="px-3 py-2">MR / Line</th>
                  <th className="px-3 py-2">Item</th>
                  <th className="px-3 py-2 text-right">Sisa MR</th>
                  <th className="px-3 py-2 text-right">Qty PO</th>
                  <th className="px-3 py-2 text-right">Harga Satuan</th>
                  <th className="px-3 py-2 text-right">Diskon Rp</th>
                  <th className="px-3 py-2">Pajak</th>
                  <th className="px-3 py-2 text-right">Subtotal</th>
                  <th className="w-10 px-2 py-2 text-center">Hapus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {calc.lines.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-4 py-6 text-center text-slate-400"
                    >
                      Belum ada baris item. Pilih MR dari antrean atau klik
                      tombol gabungkan MR di atas.
                    </td>
                  </tr>
                ) : (
                  calc.lines.map((line) => (
                    <tr
                      key={line.id}
                      className={line.isOver ? "bg-amber-50/70" : ""}
                    >
                      <td className="whitespace-nowrap px-3 py-2 font-mono text-[11px]">
                        <div className="font-semibold text-slate-800">
                          {line.mr_id || "—"}
                        </div>
                        <div className="text-slate-400">
                          {line.mr_line_id || "NO_LINE_ID"}
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          value={line.nama_item}
                          onChange={(e) =>
                            updateLine(line.id, { nama_item: e.target.value })
                          }
                          className="h-8 w-full min-w-[170px] rounded-lg border border-slate-200 px-2 text-xs"
                        />
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-right font-mono text-slate-600">
                        {line.qty_sisa} {line.satuan}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <input
                          type="number"
                          min={0}
                          step="any"
                          value={line.qty_po}
                          onChange={(e) =>
                            updateLine(line.id, {
                              qty_po: Math.max(0, toSafeNum(e.target.value)),
                            })
                          }
                          className="h-8 w-20 rounded-lg border border-slate-200 px-2 text-right font-mono text-xs"
                        />
                      </td>
                      <td className="px-3 py-2 text-right">
                        <input
                          type="number"
                          min={0}
                          value={line.harga_satuan}
                          onChange={(e) =>
                            updateLine(line.id, {
                              harga_satuan: Math.max(
                                0,
                                toSafeNum(e.target.value)
                              ),
                            })
                          }
                          className="h-8 w-28 rounded-lg border border-slate-200 px-2 text-right font-mono text-xs"
                        />
                      </td>
                      <td className="px-3 py-2 text-right">
                        <input
                          type="number"
                          min={0}
                          value={line.diskon_rp}
                          onChange={(e) =>
                            updateLine(line.id, {
                              diskon_rp: Math.max(
                                0,
                                toSafeNum(e.target.value)
                              ),
                            })
                          }
                          className="h-8 w-24 rounded-lg border border-slate-200 px-2 text-right font-mono text-xs"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <select
                          value={line.tax_mode}
                          onChange={(e) =>
                            updateLine(line.id, {
                              tax_mode: e.target.value as TaxMode,
                            })
                          }
                          className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs"
                        >
                          <option value="EXCLUDE_PPN">EXCLUDE PPN</option>
                          <option value="INCLUDE_PPN">INCLUDE PPN</option>
                          <option value="NON_PKP">NON PKP</option>
                        </select>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-right font-mono font-semibold text-slate-900">
                        {formatRupiah(line.subtotalLine)}
                      </td>
                      <td className="px-2 py-2 text-center">
                        <button
                          type="button"
                          onClick={() => removeLine(line.id)}
                          className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title="Hapus baris"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {calc.hasOverOrder && (
            <div className="space-y-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
              <label className="flex items-center gap-2 font-semibold">
                <input
                  type="checkbox"
                  checked={overOrderAuthorized}
                  onChange={(e) => setOverOrderAuthorized(e.target.checked)}
                  className="h-4 w-4 rounded border-amber-400"
                />
                Otorisasi Over-Order (Qty PO melebihi sisa MR)
              </label>
              <input
                type="text"
                value={overOrderReason}
                onChange={(e) => setOverOrderReason(e.target.value)}
                placeholder="Alasan over-order (min. 5 karakter)..."
                className="h-9 w-full rounded-lg border border-amber-300 bg-white px-3 text-xs text-slate-900"
              />
            </div>
          )}

          <div className="rounded-xl bg-slate-50 p-3 font-mono text-xs">
            Subtotal: {formatRupiah(calc.subtotal)} · Diskon:{" "}
            {formatRupiah(calc.diskonTotal)} · DPP: {formatRupiah(calc.dppTotal)}{" "}
            · PPN: {formatRupiah(calc.ppnTotal)} · Ongkir:{" "}
            {formatRupiah(calc.ongkir)} · Total:{" "}
            <strong className="text-indigo-700">
              {formatRupiah(calc.grandTotal)}
            </strong>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void submit("DRAFT")}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
            >
              {saving ? "Menyimpan..." : "Simpan Draft"}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void submit("PENDING_APPROVAL")}
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {saving ? "Menyimpan..." : "Submit Approval"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
