"use client";

import { useEffect, useMemo, useState } from "react";
import { PackageCheck, X } from "lucide-react";

export type GrTargetRow = {
  rowNumber: number;
  log_id: string;
  mr_id: string;
  project_id: string;
  no_po: string;
  no_sj: string;
  nama_item?: string;
  qty_mr?: string;
  satuan?: string;
  qty_terima: string;
  tgl_terima: string;
  file_url: string;
  status_terima?: string;
  catatan?: string;
};

type GrModalProps = {
  row: GrTargetRow | null;
  onClose: () => void;
  onSaved: () => Promise<void> | void;
};

function toNum(val: string | undefined): number {
  const n = Number(String(val ?? "").replace(",", "."));
  return Number.isFinite(n) ? n : 0;
}

export default function GrModal({ row, onClose, onSaved }: GrModalProps) {
  const [noSj, setNoSj] = useState("");
  const [tglTerima, setTglTerima] = useState("");
  const [qtyTerima, setQtyTerima] = useState("");
  const [mode, setMode] = useState<"PARTIAL" | "RECEIVED">("RECEIVED");
  const [fileUrl, setFileUrl] = useState("");
  const [catatan, setCatatan] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!row) return;
    setNoSj(row.no_sj || "");
    setTglTerima(row.tgl_terima || new Date().toISOString().slice(0, 10));
    setQtyTerima(row.qty_terima || row.qty_mr || "");
    setMode(
      String(row.status_terima ?? "")
        .toUpperCase()
        .includes("PARTIAL")
        ? "PARTIAL"
        : "RECEIVED"
    );
    setFileUrl(row.file_url || "");
    setCatatan(row.catatan || "");
    setError(null);
  }, [row]);

  const sisaQty = useMemo(() => {
    if (!row) return 0;
    const mrQty = toNum(row.qty_mr);
    const inputQty = toNum(qtyTerima);
    if (!mrQty) return 0;
    return Math.max(0, mrQty - inputQty);
  }, [row, qtyTerima]);

  if (!row) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!row) return;

    const cleanSj = noSj.trim();
    const qtyNum = Number(qtyTerima);

    if (mode === "RECEIVED" && !cleanSj) {
      setError("Nomor Surat Jalan (SJ) wajib diisi untuk Full Received.");
      return;
    }
    if (Number.isNaN(qtyNum) || qtyNum <= 0) {
      setError("Qty diterima harus lebih dari 0.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/logistik", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rowNumber: row.rowNumber,
          log_id: row.log_id,
          mr_id: row.mr_id,
          project_id: row.project_id,
          no_sj: cleanSj,
          tgl_terima: tglTerima || new Date().toISOString().slice(0, 10),
          qty_terima: qtyNum,
          mode,
          file_url: fileUrl.trim(),
          catatan: catatan.trim(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json?.error || `Gagal menyimpan GR (HTTP ${res.status})`);
      }
      await onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan GR.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between border-b border-slate-200 pb-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <PackageCheck className="h-5 w-5 text-emerald-600" />
              Input Goods Receipt (GR)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {row.log_id} · MR: {row.mr_id} · PO: {row.no_po || "—"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-sm">
          <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-700 ring-1 ring-slate-200/70">
            <div className="font-semibold text-slate-900">
              {row.nama_item || row.no_po || "Item Logistik"}
            </div>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-slate-500">
              <span>
                Qty MR:{" "}
                <strong className="text-slate-800">
                  {row.qty_mr || "—"} {row.satuan || ""}
                </strong>
              </span>
              <span>
                Estimasi Sisa:{" "}
                <strong className="text-indigo-700">
                  {sisaQty} {row.satuan || ""}
                </strong>
              </span>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setMode("PARTIAL")}
              className={`rounded-lg py-2 text-xs font-semibold transition ${
                mode === "PARTIAL"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Partial GR (Bertahap)
            </button>
            <button
              type="button"
              onClick={() => setMode("RECEIVED")}
              className={`rounded-lg py-2 text-xs font-semibold transition ${
                mode === "RECEIVED"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Full Received (Selesai)
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-medium text-slate-600">
                Nomor Surat Jalan (SJ) {mode === "RECEIVED" ? "*" : ""}
              </span>
              <input
                type="text"
                value={noSj}
                onChange={(e) => setNoSj(e.target.value)}
                placeholder="SJ/2026/..."
                className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 outline-none focus:border-indigo-500"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-600">
                Tanggal Terima *
              </span>
              <input
                type="date"
                value={tglTerima}
                onChange={(e) => setTglTerima(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 outline-none focus:border-indigo-500"
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-medium text-slate-600">
                Qty Diterima *
              </span>
              <input
                type="number"
                step="any"
                min="0"
                value={qtyTerima}
                onChange={(e) => setQtyTerima(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 outline-none focus:border-indigo-500"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-600">
                Link Bukti SJ (Drive/PDF)
              </span>
              <input
                type="url"
                value={fileUrl}
                onChange={(e) => setFileUrl(e.target.value)}
                placeholder="https://drive.google.com/..."
                className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 outline-none focus:border-indigo-500"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-medium text-slate-600">
              Catatan / Kondisi Barang (Opsional)
            </span>
            <textarea
              rows={2}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Contoh: Kemasan baik, kurang 2 pcs menyusul pengiriman tahap 2..."
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
            />
          </label>

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-9 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {saving ? "Menyimpan..." : "Simpan GR"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
