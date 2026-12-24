"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Building2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";

type VendorItem = {
  rowNumber: number;
  vendor_id: string;
  nama_vendor: string;
  kategori: string;
  pic_nama: string;
  no_tlp: string;
  email: string;
  alamat: string;
  kota: string;
  bank: string;
  no_rekening: string;
  atas_nama: string;
  npwp: string;
  no_sbu_kualifikasi: string;
  tarif_pph: string;
  top_hari: string;
  status: string;
  catatan: string;
};

type VendorFormState = Omit<VendorItem, "rowNumber">;

const EMPTY_FORM: VendorFormState = {
  vendor_id: "",
  nama_vendor: "",
  kategori: "Material",
  pic_nama: "",
  no_tlp: "",
  email: "",
  alamat: "",
  kota: "",
  bank: "",
  no_rekening: "",
  atas_nama: "",
  npwp: "",
  no_sbu_kualifikasi: "",
  tarif_pph: "",
  top_hari: "30",
  status: "ACTIVE",
  catatan: "",
};

function safeStr(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

function statusBadgeClass(status: string) {
  const s = safeStr(status).toUpperCase();
  if (s === "ACTIVE" || s === "AKTIF") {
    return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
  }
  if (s === "BLACKLIST") {
    return "bg-rose-50 text-rose-700 ring-1 ring-rose-200";
  }
  return "bg-slate-100 text-slate-600 ring-1 ring-slate-200";
}

export default function VendorManagementPage() {
  const [vendors, setVendors] = useState<VendorItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRowNumber, setEditingRowNumber] = useState<number | null>(null);
  const [form, setForm] = useState<VendorFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadVendors = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/purchasing/vendors", { cache: "no-store" });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(safeStr(json?.error) || `HTTP ${res.status}`);
      }
      const list = Array.isArray(json?.items) ? json.items : [];
      setVendors(list);
    } catch (err) {
      setVendors([]);
      setError(err instanceof Error ? err.message : "Gagal memuat vendor.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVendors();
  }, [loadVendors]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vendors.filter((v) => {
      const matchStatus =
        statusFilter === "ALL" ||
        safeStr(v.status).toUpperCase() === statusFilter;
      if (!matchStatus) return false;
      if (!q) return true;
      return [
        v.vendor_id,
        v.nama_vendor,
        v.kategori,
        v.kota,
        v.pic_nama,
        v.npwp,
        v.no_rekening,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [vendors, search, statusFilter]);

  const stats = useMemo(() => {
    const total = vendors.length;
    const active = vendors.filter((v) =>
      ["ACTIVE", "AKTIF"].includes(safeStr(v.status).toUpperCase())
    ).length;
    const withNpwp = vendors.filter((v) => Boolean(safeStr(v.npwp).trim())).length;
    const withSbu = vendors.filter((v) =>
      Boolean(safeStr(v.no_sbu_kualifikasi).trim())
    ).length;
    return { total, active, withNpwp, withSbu };
  }, [vendors]);

  function openCreateModal() {
    setEditingRowNumber(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(item: VendorItem) {
    setEditingRowNumber(item.rowNumber);
    setForm({
      vendor_id: item.vendor_id,
      nama_vendor: item.nama_vendor,
      kategori: item.kategori,
      pic_nama: item.pic_nama,
      no_tlp: item.no_tlp,
      email: item.email,
      alamat: item.alamat,
      kota: item.kota,
      bank: item.bank,
      no_rekening: item.no_rekening,
      atas_nama: item.atas_nama,
      npwp: item.npwp,
      no_sbu_kualifikasi: item.no_sbu_kualifikasi,
      tarif_pph: item.tarif_pph,
      top_hari: item.top_hari,
      status: item.status || "ACTIVE",
      catatan: item.catatan,
    });
    setFormError(null);
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.nama_vendor.trim()) {
      setFormError("Nama vendor wajib diisi.");
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      const isEdit = editingRowNumber !== null;
      const res = await fetch("/api/purchasing/vendors", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isEdit ? { rowNumber: editingRowNumber, ...form } : form
        ),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(safeStr(json?.error) || "Gagal menyimpan vendor.");
      }
      setModalOpen(false);
      await loadVendors();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Gagal menyimpan.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-6">
      {/* Header */}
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
            <Building2 className="h-6 w-6 text-indigo-600" />
            Vendor Management
          </h1>
          <p className="text-sm text-slate-500">
            Master supplier & subkon — sinkron langsung ke tab{" "}
            <code>MASTER_VENDOR</code> (<code>DB_BBM_ERP</code>)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadVendors}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            Tambah Vendor
          </button>
        </div>
      </div>

      {/* KPI */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Total Vendor</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{stats.total}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Vendor Aktif</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">
            {stats.active}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Terdaftar NPWP</p>
          <p className="mt-1 text-2xl font-bold text-indigo-700">
            {stats.withNpwp}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Punya SBU / Kualifikasi</p>
          <p className="mt-1 flex items-center gap-1.5 text-2xl font-bold text-slate-900">
            <ShieldCheck className="h-5 w-5 text-slate-400" />
            {stats.withSbu}
          </p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari ID, nama vendor, kategori, kota, NPWP, atau rekening..."
            className="h-9 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500"
        >
          <option value="ALL">Semua Status</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="INACTIVE">INACTIVE</option>
          <option value="BLACKLIST">BLACKLIST</option>
        </select>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Vendor & Kategori</th>
                <th className="px-4 py-3">PIC & Kontak</th>
                <th className="px-4 py-3">Rekening Pembayaran</th>
                <th className="px-4 py-3">Pajak / SBU</th>
                <th className="px-4 py-3 text-center">TOP</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center text-slate-400">
                    Memuat data vendor...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center text-slate-400">
                    Tidak ada data vendor yang cocok.
                  </td>
                </tr>
              ) : (
                filtered.map((v) => (
                  <tr key={`${v.rowNumber}-${v.vendor_id}`} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold text-slate-900">
                      {v.vendor_id || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">
                        {v.nama_vendor || "—"}
                      </div>
                      <div className="text-xs text-slate-500">
                        {v.kategori || "Umum"}
                        {v.kota ? ` · ${v.kota}` : ""}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      <div className="font-medium">{v.pic_nama || "—"}</div>
                      <div className="text-slate-500">
                        {v.no_tlp || v.email || "—"}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      <div className="font-medium">
                        {v.bank ? `${v.bank} · ${v.no_rekening}` : "—"}
                      </div>
                      <div className="text-slate-500">{v.atas_nama || ""}</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      <div>NPWP: {v.npwp || "—"}</div>
                      <div className="text-slate-500">
                        PPh: {v.tarif_pph || "—"}
                        {v.no_sbu_kualifikasi ? ` · SBU: ${v.no_sbu_kualifikasi}` : ""}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-center text-xs tabular-nums text-slate-700">
                      {v.top_hari ? `${v.top_hari} hr` : "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-center">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusBadgeClass(
                          v.status
                        )}`}
                      >
                        {v.status || "ACTIVE"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openEditModal(v)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Edit */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingRowNumber !== null ? "Edit Vendor" : "Tambah Vendor Baru"}
                </h2>
                <p className="text-xs text-slate-500">
                  {editingRowNumber !== null
                    ? `Baris Sheet #${editingRowNumber}`
                    : "ID vendor (VND-xxx) dibuat otomatis jika dikosongkan."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-sm">
              {formError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {formError}
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">Vendor ID</span>
                  <input
                    type="text"
                    value={form.vendor_id}
                    onChange={(e) => setForm({ ...form, vendor_id: e.target.value })}
                    placeholder="Auto (VND-xxx)"
                    disabled={editingRowNumber !== null}
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 disabled:bg-slate-50"
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className="text-xs font-medium text-slate-600">
                    Nama Vendor *
                  </span>
                  <input
                    type="text"
                    required
                    value={form.nama_vendor}
                    onChange={(e) =>
                      setForm({ ...form, nama_vendor: e.target.value })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">Kategori</span>
                  <input
                    type="text"
                    value={form.kategori}
                    onChange={(e) => setForm({ ...form, kategori: e.target.value })}
                    placeholder="Material / Jasa / Subkon"
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">PIC Nama</span>
                  <input
                    type="text"
                    value={form.pic_nama}
                    onChange={(e) => setForm({ ...form, pic_nama: e.target.value })}
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">No. Telepon</span>
                  <input
                    type="text"
                    value={form.no_tlp}
                    onChange={(e) => setForm({ ...form, no_tlp: e.target.value })}
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">Email</span>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">Kota</span>
                  <input
                    type="text"
                    value={form.kota}
                    onChange={(e) => setForm({ ...form, kota: e.target.value })}
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">TOP (Hari)</span>
                  <input
                    type="text"
                    value={form.top_hari}
                    onChange={(e) => setForm({ ...form, top_hari: e.target.value })}
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-medium text-slate-600">Alamat</span>
                <input
                  type="text"
                  value={form.alamat}
                  onChange={(e) => setForm({ ...form, alamat: e.target.value })}
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3"
                />
              </label>

              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">Bank</span>
                  <input
                    type="text"
                    value={form.bank}
                    onChange={(e) => setForm({ ...form, bank: e.target.value })}
                    placeholder="BCA / Mandiri / BNI"
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">No. Rekening</span>
                  <input
                    type="text"
                    value={form.no_rekening}
                    onChange={(e) =>
                      setForm({ ...form, no_rekening: e.target.value })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">Atas Nama</span>
                  <input
                    type="text"
                    value={form.atas_nama}
                    onChange={(e) => setForm({ ...form, atas_nama: e.target.value })}
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-4">
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">NPWP</span>
                  <input
                    type="text"
                    value={form.npwp}
                    onChange={(e) => setForm({ ...form, npwp: e.target.value })}
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">No. SBU</span>
                  <input
                    type="text"
                    value={form.no_sbu_kualifikasi}
                    onChange={(e) =>
                      setForm({ ...form, no_sbu_kualifikasi: e.target.value })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">Tarif PPh</span>
                  <input
                    type="text"
                    value={form.tarif_pph}
                    onChange={(e) => setForm({ ...form, tarif_pph: e.target.value })}
                    placeholder="1.75% / 2.65% / 2%"
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">Status</span>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 bg-white px-3"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="INACTIVE">INACTIVE</option>
                    <option value="BLACKLIST">BLACKLIST</option>
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-medium text-slate-600">Catatan</span>
                <textarea
                  rows={2}
                  value={form.catatan}
                  onChange={(e) => setForm({ ...form, catatan: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-3"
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
                  {saving ? "Menyimpan..." : "Simpan Vendor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
