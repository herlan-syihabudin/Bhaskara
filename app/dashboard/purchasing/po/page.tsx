"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  FileText,
  Plus,
  RefreshCw,
  Search,
  X,
} from "lucide-react";

type MrOption = {
  rowNumber: number;
  mr_id: string;
  tanggal: string;
  project_id: string;
  nama_item: string;
  qty: string;
  satuan: string;
  prioritas: string;
  status_mr: string;
  linked_no_po: string;
  linked_vendor_id: string;
  linked_log_id: string;
  status_terima: string;
};

type VendorOption = {
  vendor_id: string;
  nama_vendor: string;
  kategori: string;
  top_hari: string;
  status: string;
};

type PoEntry = {
  rowNumber: number;
  log_id: string;
  mr_id: string;
  project_id: string;
  no_po: string;
  no_sj: string;
  vendor_id: string;
  tgl_kirim: string;
  status_terima: string;
};

function safeStr(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

export default function PurchaseOrderPage() {
  const [mrItems, setMrItems] = useState<MrOption[]>([]);
  const [vendors, setVendors] = useState<VendorOption[]>([]);
  const [poList, setPoList] = useState<PoEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedMrRow, setSelectedMrRow] = useState<string>("");
  const [vendorId, setVendorId] = useState("");
  const [noPo, setNoPo] = useState("");
  const [tglKirim, setTglKirim] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/purchasing/po", { cache: "no-store" });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(safeStr(json?.error) || `HTTP ${res.status}`);
      }
      setMrItems(Array.isArray(json?.mrItems) ? json.mrItems : []);
      setVendors(Array.isArray(json?.vendors) ? json.vendors : []);
      setPoList(Array.isArray(json?.poList) ? json.poList : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data PO.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const vendorMap = useMemo(() => {
    const map = new Map<string, VendorOption>();
    for (const v of vendors) map.set(v.vendor_id, v);
    return map;
  }, [vendors]);

  const openMrList = useMemo(
    () => mrItems.filter((m) => !m.linked_no_po),
    [mrItems]
  );

  const filteredPo = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return poList;
    return poList.filter((p) => {
      const vName = vendorMap.get(p.vendor_id)?.nama_vendor ?? "";
      return [p.no_po, p.mr_id, p.project_id, p.vendor_id, vName, p.status_terima]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [poList, search, vendorMap]);

  function openCreateModal(presetMr?: MrOption) {
    setFormError(null);
    setSelectedMrRow(presetMr ? String(presetMr.rowNumber) : openMrList[0] ? String(openMrList[0].rowNumber) : "");
    setVendorId(presetMr?.linked_vendor_id || vendors[0]?.vendor_id || "");
    setNoPo("");
    setTglKirim("");
    setFileUrl("");
    setModalOpen(true);
  }

  async function handleCreatePo(e: React.FormEvent) {
    e.preventDefault();
    const mr = mrItems.find((m) => String(m.rowNumber) === selectedMrRow);
    if (!mr) {
      setFormError("Pilih Material Request (MR) terlebih dahulu.");
      return;
    }
    if (!vendorId) {
      setFormError("Pilih vendor dari MASTER_VENDOR.");
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      const res = await fetch("/api/purchasing/po", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mrRowNumber: mr.rowNumber,
          mr_id: mr.mr_id,
          project_id: mr.project_id,
          vendor_id: vendorId,
          no_po: noPo.trim(),
          tgl_kirim: tglKirim.trim(),
          file_url: fileUrl.trim(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(safeStr(json?.error) || "Gagal menerbitkan PO.");
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Gagal menyimpan PO.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            href="/dashboard/purchasing"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Dashboard Purchasing
          </Link>
          <h1 className="mt-2 flex items-center gap-2 text-2xl font-bold text-slate-900">
            <FileText className="h-6 w-6 text-indigo-600" />
            Purchase Order (PO)
          </h1>
          <p className="text-sm text-slate-500">
            Terbitkan PO dari <code>MATERIAL_REQUESTS</code> dan sinkronkan ke{" "}
            <code>LOGISTIK</code>.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadData}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => openCreateModal()}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            Buat PO Baru
          </button>
        </div>
      </div>

      {/* KPI */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">MR Menunggu PO</p>
          <p className="mt-1 text-2xl font-bold text-amber-700">
            {openMrList.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">PO Terbit</p>
          <p className="mt-1 text-2xl font-bold text-indigo-700">
            {poList.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Vendor Terdaftar</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {vendors.length}
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {/* Antrean MR siap PO */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Antrean MR Belum Terbit PO ({openMrList.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-2.5">MR ID</th>
                <th className="px-4 py-2.5">Proyek</th>
                <th className="px-4 py-2.5">Item</th>
                <th className="px-4 py-2.5 text-right">Qty</th>
                <th className="px-4 py-2.5 text-center">Status MR</th>
                <th className="px-4 py-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                    Memuat antrean MR...
                  </td>
                </tr>
              ) : openMrList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                    Semua MR sudah terikat ke PO.
                  </td>
                </tr>
              ) : (
                openMrList.slice(0, 15).map((m) => (
                  <tr key={m.rowNumber} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-4 py-2.5 font-mono text-xs font-semibold text-slate-900">
                      {m.mr_id}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-xs font-medium text-slate-700">
                      {m.project_id}
                    </td>
                    <td className="px-4 py-2.5 text-slate-800">{m.nama_item || "—"}</td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-right tabular-nums text-xs text-slate-700">
                      {m.qty} {m.satuan}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-center text-xs font-semibold text-amber-700">
                      {m.status_mr}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => openCreateModal(m)}
                        className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        Terbitkan PO
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Daftar PO Terbit */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Daftar PO Terbit
            </h2>
            <p className="text-xs text-slate-500">
              Sumber sinkronisasi: tab <code>LOGISTIK</code>
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari No. PO, MR, proyek, vendor..."
              className="h-9 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">No. PO</th>
                <th className="px-4 py-3">MR ID</th>
                <th className="px-4 py-3">Proyek</th>
                <th className="px-4 py-3">Vendor</th>
                <th className="px-4 py-3">Status Logistik</th>
                <th className="px-4 py-3 text-right">Monitoring</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPo.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                    Belum ada PO tercatat.
                  </td>
                </tr>
              ) : (
                filteredPo.map((p) => {
                  const vendor = vendorMap.get(p.vendor_id);
                  return (
                    <tr key={`${p.rowNumber}-${p.no_po}`} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold text-slate-900">
                        {p.no_po}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-700">
                        {p.mr_id || "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs font-medium text-slate-700">
                        {p.project_id || "—"}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700">
                        {vendor?.nama_vendor || p.vendor_id || "—"}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {p.status_terima || "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        {p.project_id ? (
                          <Link
                            href={`/dashboard/logistik/${encodeURIComponent(
                              p.project_id
                            )}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            Logistik
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Buat PO */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-lg font-bold text-slate-900">Terbitkan PO</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePo} className="mt-4 space-y-4 text-sm">
              {formError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {formError}
                </div>
              )}

              <label className="block">
                <span className="text-xs font-medium text-slate-600">
                  Pilih Material Request (MR) *
                </span>
                <select
                  value={selectedMrRow}
                  onChange={(e) => setSelectedMrRow(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3"
                >
                  <option value="">-- Pilih MR --</option>
                  {openMrList.map((m) => (
                    <option key={m.rowNumber} value={String(m.rowNumber)}>
                      {m.mr_id} · {m.project_id} · {m.nama_item} ({m.qty} {m.satuan})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-medium text-slate-600">
                  Vendor / Supplier *
                </span>
                <select
                  value={vendorId}
                  onChange={(e) => setVendorId(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3"
                >
                  <option value="">-- Pilih Vendor --</option>
                  {vendors.map((v) => (
                    <option key={v.vendor_id} value={v.vendor_id}>
                      {v.vendor_id} — {v.nama_vendor}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    Nomor PO (Opsional)
                  </span>
                  <input
                    type="text"
                    value={noPo}
                    onChange={(e) => setNoPo(e.target.value)}
                    placeholder="Auto-generate jika kosong"
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    Estimasi Tgl Kirim
                  </span>
                  <input
                    type="date"
                    value={tglKirim}
                    onChange={(e) => setTglKirim(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-medium text-slate-600">
                  Link File PO (Google Drive / PDF)
                </span>
                <input
                  type="url"
                  value={fileUrl}
                  onChange={(e) => setFileUrl(e.target.value)}
                  placeholder="https://drive.google.com/..."
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                />
              </label>

              <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-9 rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-9 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  {saving ? "Menerbitkan..." : "Simpan & Sync PO"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
