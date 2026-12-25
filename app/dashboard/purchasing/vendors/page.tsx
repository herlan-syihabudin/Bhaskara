
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  RefreshCw,
  Pencil,
  X,
  Building2,
  Users,
  CheckCircle2,
  Clock3,
  AlertTriangle,
  Save,
  Loader2,
  FileWarning,
} from "lucide-react";

type VendorStatus = "PENDING_VERIFY" | "ACTIVE" | "INACTIVE" | "BLACKLIST";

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
  status: VendorStatus;
  catatan: string;
  is_complete?: boolean;
  missing_fields?: string[];
};

type VendorForm = {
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
  catatan: string;
};

type DuplicateInfo = {
  vendor_id?: string;
  nama_vendor?: string;
  npwp?: string;
  reason?: string;
};

const EMPTY_FORM: VendorForm = {
  nama_vendor: "",
  kategori: "",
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
  catatan: "",
};

const STATUS_LABEL: Record<VendorStatus, string> = {
  PENDING_VERIFY: "Menunggu Verifikasi",
  ACTIVE: "Aktif",
  INACTIVE: "Tidak Aktif",
  BLACKLIST: "Blacklist",
};

const REQUIRED_FIELDS: { key: keyof VendorForm; label: string }[] = [
  { key: "nama_vendor", label: "Nama vendor" },
  { key: "kategori", label: "Kategori" },
  { key: "alamat", label: "Alamat" },
  { key: "kota", label: "Kota" },
  { key: "npwp", label: "NPWP" },
  { key: "bank", label: "Bank" },
  { key: "no_rekening", label: "Nomor rekening" },
  { key: "atas_nama", label: "Nama pemilik rekening" },
  { key: "tarif_pph", label: "Tarif PPh" },
];

function safeStr(value: unknown): string {
  return value === null || value === undefined ? "" : String(value).trim();
}

function getMissingFields(vendor: Partial<VendorForm>): string[] {
  const missing = REQUIRED_FIELDS
    .filter(({ key }) => !safeStr(vendor[key]))
    .map(({ label }) => label);

  if (!safeStr(vendor.no_tlp) && !safeStr(vendor.email)) {
    missing.push("Nomor telepon atau email");
  }

  return missing;
}

function getStatusClass(status: VendorStatus) {
  switch (status) {
    case "ACTIVE":
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";
    case "BLACKLIST":
      return "bg-red-50 text-red-700 ring-red-200";
    case "INACTIVE":
      return "bg-slate-100 text-slate-600 ring-slate-200";
    default:
      return "bg-amber-50 text-amber-700 ring-amber-200";
  }
}

function InputField({
  label,
  value,
  onChange,
  required,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || `Masukkan ${label.toLowerCase()}`}
        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
      />
    </label>
  );
}

export default function VendorManagementPage() {
  const [vendors, setVendors] = useState<VendorItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState<VendorItem | null>(null);
  const [form, setForm] = useState<VendorForm>(EMPTY_FORM);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [duplicate, setDuplicate] = useState<DuplicateInfo | null>(null);

  const loadVendors = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/purchasing/vendors", {
        method: "GET",
        cache: "no-store",
      });

      const json = await response.json();

      if (!response.ok) {
        throw new Error(json?.message || json?.error || "Gagal memuat data vendor.");
      }

      const list = Array.isArray(json?.data) ? json.data : [];

      setVendors(
        list.map((item: Record<string, unknown>) => ({
          ...item,
          rowNumber: Number(item.rowNumber),
          vendor_id: safeStr(item.vendor_id),
          nama_vendor: safeStr(item.nama_vendor),
          kategori: safeStr(item.kategori),
          pic_nama: safeStr(item.pic_nama),
          no_tlp: safeStr(item.no_tlp),
          email: safeStr(item.email),
          alamat: safeStr(item.alamat),
          kota: safeStr(item.kota),
          bank: safeStr(item.bank),
          no_rekening: safeStr(item.no_rekening),
          atas_nama: safeStr(item.atas_nama),
          npwp: safeStr(item.npwp),
          no_sbu_kualifikasi: safeStr(item.no_sbu_kualifikasi),
          tarif_pph: safeStr(item.tarif_pph),
          top_hari: safeStr(item.top_hari),
          status: safeStr(item.status) as VendorStatus,
          catatan: safeStr(item.catatan),
        }))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan saat memuat vendor.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVendors();
  }, [loadVendors]);

  const filteredVendors = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return vendors.filter((vendor) => {
      const matchesSearch =
        !keyword ||
        [
          vendor.vendor_id,
          vendor.nama_vendor,
          vendor.kategori,
          vendor.pic_nama,
          vendor.kota,
          vendor.npwp,
        ].some((value) => safeStr(value).toLowerCase().includes(keyword));

      const matchesStatus =
        statusFilter === "ALL" || vendor.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [vendors, search, statusFilter]);

  const stats = useMemo(
    () => ({
      total: vendors.length,
      active: vendors.filter((v) => v.status === "ACTIVE").length,
      pending: vendors.filter((v) => v.status === "PENDING_VERIFY").length,
      incomplete: vendors.filter((v) => getMissingFields(v).length > 0).length,
    }),
    [vendors]
  );

  const completeness = useMemo(
    () => getMissingFields(form),
    [form]
  );

  function updateField<K extends keyof VendorForm>(key: K, value: VendorForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function openCreateModal() {
    setEditingVendor(null);
    setForm(EMPTY_FORM);
    setError("");
    setDuplicate(null);
    setModalOpen(true);
  }

  function openEditModal(vendor: VendorItem) {
    if (!vendor.rowNumber || !Number.isFinite(vendor.rowNumber)) {
      setError("Nomor baris vendor tidak tersedia dari API. Periksa rowNumber pada response GET.");
      return;
    }

    setEditingVendor(vendor);
    setForm({
      nama_vendor: vendor.nama_vendor,
      kategori: vendor.kategori,
      pic_nama: vendor.pic_nama,
      no_tlp: vendor.no_tlp,
      email: vendor.email,
      alamat: vendor.alamat,
      kota: vendor.kota,
      bank: vendor.bank,
      no_rekening: vendor.no_rekening,
      atas_nama: vendor.atas_nama,
      npwp: vendor.npwp,
      no_sbu_kualifikasi: vendor.no_sbu_kualifikasi,
      tarif_pph: vendor.tarif_pph,
      top_hari: vendor.top_hari,
      catatan: vendor.catatan,
    });
    setError("");
    setDuplicate(null);
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;
    setModalOpen(false);
    setEditingVendor(null);
    setForm(EMPTY_FORM);
    setError("");
    setDuplicate(null);
  }

  async function submitVendor(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setDuplicate(null);

    if (completeness.length > 0) {
      setError(`Data belum lengkap: ${completeness.join(", ")}.`);
      return;
    }

    if (!form.no_tlp.trim() && !form.email.trim()) {
      setError("Isi minimal nomor telepon atau email vendor.");
      return;
    }

    setSaving(true);

    try {
      const isEdit = Boolean(editingVendor);

      const payload = isEdit
        ? { rowNumber: editingVendor!.rowNumber, ...form }
        : { ...form };

      const response = await fetch("/api/purchasing/vendors", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await response.json();

      if (!response.ok) {
        if (response.status === 409 && json?.code === "DUPLICATE_VENDOR") {
          setDuplicate(json?.duplicate || null);
          throw new Error(
            json?.message ||
              "Vendor terindikasi sudah terdaftar. Periksa data vendor yang ditemukan."
          );
        }

        throw new Error(
          json?.message || json?.error || "Gagal menyimpan data vendor."
        );
      }

      setModalOpen(false);
      setEditingVendor(null);
      setForm(EMPTY_FORM);
      setSuccess(
        isEdit
          ? "Data vendor berhasil diperbarui."
          : "Vendor berhasil didaftarkan dan masuk antrean verifikasi."
      );

      await loadVendors();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan saat menyimpan data.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-7">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
              <span>Purchasing</span>
              <span>/</span>
              <span className="font-medium text-emerald-700">Vendor Management</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Vendor Management
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Pengelolaan master data, administrasi, dan kelengkapan vendor BBM.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={loadVendors}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
            <button
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800"
            >
              <Plus size={17} />
              Tambah Vendor
            </button>
          </div>
        </div>

        {/* Notifications */}
        {error && !modalOpen && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertTriangle size={18} className="mt-0.5 shrink-0" />
            <div className="flex-1">{error}</div>
            <button onClick={() => setError("")} aria-label="Tutup">
              <X size={17} />
            </button>
          </div>
        )}

        {success && (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            <div className="flex-1">{success}</div>
            <button onClick={() => setSuccess("")} aria-label="Tutup">
              <X size={17} />
            </button>
          </div>
        )}

        {/* KPI */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">Total Vendor</p>
              <Building2 className="text-slate-400" size={20} />
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">{stats.total}</p>
            <p className="mt-1 text-xs text-slate-400">Seluruh data vendor</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">Vendor Aktif</p>
              <CheckCircle2 className="text-emerald-600" size={20} />
            </div>
            <p className="mt-3 text-3xl font-bold text-emerald-700">{stats.active}</p>
            <p className="mt-1 text-xs text-slate-400">Status ACTIVE</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">Menunggu Verifikasi</p>
              <Clock3 className="text-amber-500" size={20} />
            </div>
            <p className="mt-3 text-3xl font-bold text-amber-600">{stats.pending}</p>
            <p className="mt-1 text-xs text-slate-400">Status PENDING_VERIFY</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">Data Belum Lengkap</p>
              <FileWarning className="text-orange-500" size={20} />
            </div>
            <p className="mt-3 text-3xl font-bold text-orange-600">{stats.incomplete}</p>
            <p className="mt-1 text-xs text-slate-400">Perlu dilengkapi</p>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">Database Vendor</h2>
              <p className="mt-1 text-xs text-slate-500">
                Daftar vendor yang tersimpan pada Master Vendor.
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama, kode, NPWP..."
                  className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-emerald-600 sm:w-64"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-600"
              >
                <option value="ALL">Semua Status</option>
                <option value="PENDING_VERIFY">Menunggu Verifikasi</option>
                <option value="ACTIVE">Aktif</option>
                <option value="INACTIVE">Tidak Aktif</option>
                <option value="BLACKLIST">Blacklist</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-slate-500">
              <Loader2 size={20} className="animate-spin" />
              Memuat database vendor...
            </div>
          ) : filteredVendors.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
              <Users size={34} className="text-slate-300" />
              <p className="mt-3 font-medium text-slate-700">Vendor tidak ditemukan</p>
              <p className="mt-1 text-sm text-slate-400">
                Ubah kata pencarian atau tambahkan vendor baru.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-5 py-3.5 font-semibold">Vendor</th>
                      <th className="px-5 py-3.5 font-semibold">Kategori</th>
                      <th className="px-5 py-3.5 font-semibold">Kontak</th>
                      <th className="px-5 py-3.5 font-semibold">Lokasi</th>
                      <th className="px-5 py-3.5 font-semibold">Kelengkapan</th>
                      <th className="px-5 py-3.5 font-semibold">Status</th>
                      <th className="px-5 py-3.5 text-right font-semibold">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredVendors.map((vendor) => {
                      const missing = getMissingFields(vendor);
                      const complete = missing.length === 0;

                      return (
                        <tr key={`${vendor.vendor_id}-${vendor.rowNumber}`} className="hover:bg-slate-50/70">
                          <td className="px-5 py-4">
                            <p className="font-semibold text-slate-900">
                              {vendor.nama_vendor || "-"}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              {vendor.vendor_id || "Kode belum tersedia"}
                            </p>
                          </td>
                          <td className="px-5 py-4 text-slate-600">
                            {vendor.kategori || "-"}
                          </td>
                          <td className="px-5 py-4">
                            <p className="text-slate-700">{vendor.pic_nama || "-"}</p>
                            <p className="mt-1 text-xs text-slate-400">
                              {vendor.no_tlp || vendor.email || "-"}
                            </p>
                          </td>
                          <td className="px-5 py-4 text-slate-600">
                            {vendor.kota || "-"}
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                                complete
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-orange-50 text-orange-700"
                              }`}
                            >
                              {complete ? <CheckCircle2 size={13} /> : <AlertTriangle size={13} />}
                              {complete ? "Lengkap" : `${missing.length} data kurang`}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
                                getStatusClass(vendor.status)
                              }`}
                            >
                              {STATUS_LABEL[vendor.status] || vendor.status || "Belum ditentukan"}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-right">
                            <button
                              onClick={() => openEditModal(vendor)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
                            >
                              <Pencil size={13} />
                              Edit
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
                Menampilkan {filteredVendors.length} dari {vendors.length} vendor.
              </div>
            </>
          )}
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/50 p-3 backdrop-blur-sm sm:p-6">
          <div className="my-auto w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-7">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingVendor ? "Edit Data Vendor" : "Registrasi Vendor Baru"}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {editingVendor
                    ? `Memperbarui ${editingVendor.vendor_id}`
                    : "Lengkapi informasi administrasi dan pembayaran vendor."}
                </p>
              </div>
              <button
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                aria-label="Tutup modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={submitVendor}>
              <div className="max-h-[70vh] space-y-6 overflow-y-auto px-5 py-6 sm:px-7">
                {error && (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    <div className="flex items-start gap-2">
                      <AlertTriangle size={17} className="mt-0.5 shrink-0" />
                      <span>{error}</span>
                    </div>
                    {duplicate && (
                      <div className="mt-3 rounded-md border border-red-200 bg-white p-3 text-xs">
                        <p className="font-semibold">Data yang terindikasi duplikat:</p>
                        <p className="mt-1">Nama: {duplicate.nama_vendor || "-"}</p>
                        <p>Kode: {duplicate.vendor_id || "-"}</p>
                        {duplicate.reason && <p>Alasan: {duplicate.reason}</p>}
                        <p className="mt-2 text-slate-500">
                          Periksa data tersebut sebelum melakukan pendaftaran ulang.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <section>
                  <div className="mb-4 border-b border-slate-100 pb-2">
                    <h3 className="font-semibold text-slate-800">Informasi Perusahaan</h3>
                    <p className="mt-1 text-xs text-slate-400">Identitas dasar dan alamat vendor.</p>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <InputField
                      label="Nama Vendor"
                      value={form.nama_vendor}
                      onChange={(v) => updateField("nama_vendor", v)}
                      required
                    />
                    <InputField
                      label="Kategori Vendor"
                      value={form.kategori}
                      onChange={(v) => updateField("kategori", v)}
                      placeholder="Contoh: Material, Jasa, Subkontraktor"
                      required
                    />
                    <InputField
                      label="Nama PIC"
                      value={form.pic_nama}
                      onChange={(v) => updateField("pic_nama", v)}
                    />
                    <InputField
                      label="Nomor Telepon"
                      value={form.no_tlp}
                      onChange={(v) => updateField("no_tlp", v)}
                      placeholder="08xxxxxxxxxx"
                    />
                    <InputField
                      label="Email"
                      value={form.email}
                      onChange={(v) => updateField("email", v)}
                      type="email"
                    />
                    <InputField
                      label="Kota"
                      value={form.kota}
                      onChange={(v) => updateField("kota", v)}
                      required
                    />
                    <div className="md:col-span-2">
                      <InputField
                        label="Alamat Lengkap"
                        value={form.alamat}
                        onChange={(v) => updateField("alamat", v)}
                        required
                      />
                    </div>
                  </div>
                </section>

                <section>
                  <div className="mb-4 border-b border-slate-100 pb-2">
                    <h3 className="font-semibold text-slate-800">Legalitas & Perpajakan</h3>
                    <p className="mt-1 text-xs text-slate-400">Informasi perpajakan dan kualifikasi vendor.</p>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <InputField
                      label="NPWP"
                      value={form.npwp}
                      onChange={(v) => updateField("npwp", v)}
                      required
                    />
                    <InputField
                      label="Nomor SBU / Kualifikasi"
                      value={form.no_sbu_kualifikasi}
                      onChange={(v) => updateField("no_sbu_kualifikasi", v)}
                    />
                    <InputField
                      label="Tarif PPh"
                      value={form.tarif_pph}
                      onChange={(v) => updateField("tarif_pph", v)}
                      placeholder="Contoh: 2%"
                      required
                    />
                  </div>
                </section>

                <section>
                  <div className="mb-4 border-b border-slate-100 pb-2">
                    <h3 className="font-semibold text-slate-800">Informasi Pembayaran</h3>
                    <p className="mt-1 text-xs text-slate-400">Rekening resmi dan termin pembayaran vendor.</p>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <InputField
                      label="Nama Bank"
                      value={form.bank}
                      onChange={(v) => updateField("bank", v)}
                      required
                    />
                    <InputField
                      label="Nomor Rekening"
                      value={form.no_rekening}
                      onChange={(v) => updateField("no_rekening", v)}
                      required
                    />
                    <InputField
                      label="Atas Nama Rekening"
                      value={form.atas_nama}
                      onChange={(v) => updateField("atas_nama", v)}
                      required
                    />
                    <InputField
                      label="Term of Payment (Hari)"
                      value={form.top_hari}
                      onChange={(v) => updateField("top_hari", v)}
                      type="number"
                    />
                  </div>
                </section>

                <section>
                  <div className="mb-4 border-b border-slate-100 pb-2">
                    <h3 className="font-semibold text-slate-800">Catatan Internal</h3>
                  </div>
                  <textarea
                    value={form.catatan}
                    onChange={(e) => updateField("catatan", e.target.value)}
                    rows={3}
                    placeholder="Catatan tambahan mengenai vendor..."
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  />
                </section>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">Kelengkapan Data</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {completeness.length === 0
                          ? "Persyaratan data wajib telah terpenuhi."
                          : `${completeness.length} persyaratan masih perlu dilengkapi.`}
                      </p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      completeness.length === 0
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-amber-100 text-amber-700"
                    }`}>
                      {completeness.length === 0 ? "Lengkap" : "Belum Lengkap"}
                    </span>
                  </div>
                  {completeness.length > 0 && (
                    <p className="mt-3 text-xs leading-5 text-slate-600">
                      Belum lengkap: {completeness.join(", ")}.
                    </p>
                  )}
                </div>

                {!editingVendor && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                    Vendor baru akan disimpan dengan status <strong>PENDING_VERIFY</strong>.
                    Vendor belum dianggap aktif sebelum proses verifikasi dilakukan.
                  </div>
                )}
              </div>

              <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving || completeness.length > 0}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <Save size={16} />
                      {editingVendor ? "Simpan Perubahan" : "Daftarkan Vendor"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
