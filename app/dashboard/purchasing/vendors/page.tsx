"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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

type VendorStatus =
  | "PENDING_VERIFY"
  | "APPROVED"
  | "ACTIVE"
  | "SUSPENDED"
  | "INACTIVE"
  | "BLACKLIST";

type VendorType =
  | "MATERIAL_SUPPLIER"
  | "SUBCONTRACTOR"
  | "SERVICE_PROVIDER"
  | "EQUIPMENT_RENTAL"
  | "MANUFACTURER"
  | "DISTRIBUTOR"
  | "GENERAL_SUPPLIER";

type VendorItem = {
  rowNumber: number;
  vendor_id: string;
  nama_vendor: string;
  kategori: string;
  vendor_type: VendorType;
  pic_nama: string;
  no_tlp: string;
  email: string;
  alamat: string;
  kota: string;
  bank: string;
  no_rekening: string;
  no_rekening_masked: string;
  atas_nama: string;
  npwp: string;
  no_sbu_kualifikasi: string;
  tarif_pph: string;
  top_hari: string;
  status: VendorStatus;
  catatan: string;
  transaction_ready: boolean;
  ap_ready: boolean;
  is_complete: boolean;
  missing_transaction: string[];
  missing_admin: string[];
  missing_fields: string[];
};

type VendorFormState = Omit<
  VendorItem,
  | "rowNumber"
  | "vendor_type"
  | "no_rekening_masked"
  | "transaction_ready"
  | "ap_ready"
  | "is_complete"
  | "missing_transaction"
  | "missing_admin"
  | "missing_fields"
>;

type DuplicateCandidate = {
  vendor_id: string;
  nama_vendor: string;
  status?: string;
};

const CATEGORY_DEFAULTS: Record<
  string,
  { tarif_pph: string; top_hari: string }
> = {
  Material: { tarif_pph: "Non-Final / Cek PKP", top_hari: "30" },
  Subkon: { tarif_pph: "2.65%", top_hari: "14" },
  Mandor: { tarif_pph: "2%", top_hari: "7" },
  "Sewa Alat": { tarif_pph: "2%", top_hari: "30" },
  Jasa: { tarif_pph: "2%", top_hari: "30" },
};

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
  status: "PENDING_VERIFY",
  catatan: "",
};

function safeStr(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

function statusBadgeClass(status: string) {
  const s = safeStr(status).toUpperCase();
  if (s === "APPROVED" || s === "ACTIVE") {
    return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
  }
  if (s === "BLACKLIST") {
    return "bg-rose-50 text-rose-700 ring-1 ring-rose-200";
  }
  if (s === "SUSPENDED") {
    return "bg-orange-50 text-orange-800 ring-1 ring-orange-200";
  }
  if (s === "PENDING_VERIFY") {
    return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
  }
  return "bg-slate-100 text-slate-600 ring-1 ring-slate-200";
}

function labelVendorType(t: string) {
  switch (t) {
    case "SUBCONTRACTOR":
      return "Subkon";
    case "EQUIPMENT_RENTAL":
      return "Rental Alat";
    case "SERVICE_PROVIDER":
      return "Jasa";
    case "GENERAL_SUPPLIER":
      return "General";
    default:
      return "Material";
  }
}

export default function VendorManagementPage() {
  const [vendors, setVendors] = useState<VendorItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRowNumber, setEditingRowNumber] = useState<number | null>(null);
  const [form, setForm] = useState<VendorFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [duplicates, setDuplicates] = useState<DuplicateCandidate[]>([]);
  const [showDuplicateWarning, setShowDuplicateWarning] = useState(false);

  const touchedPphRef = useRef(false);
  const touchedTopRef = useRef(false);

  const loadVendors = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/purchasing/vendors", {
        cache: "no-store",
      });
      const json = await res.json().catch(() => null);

      if (!res.ok || !json?.success) {
        throw new Error(
          safeStr(json?.message) ||
            safeStr(json?.error) ||
            `HTTP ${res.status}`
        );
      }

      const list = Array.isArray(json?.data) ? json.data : [];
      const normalized: VendorItem[] = list.map(
        (v: any, idx: number): VendorItem => ({
          rowNumber: Number(v?.rowNumber) || idx + 2,
          vendor_id: safeStr(v?.vendor_id),
          nama_vendor: safeStr(v?.nama_vendor),
          kategori: safeStr(v?.kategori) || "Material",
          vendor_type:
            (safeStr(v?.vendor_type) as VendorType) || "MATERIAL_SUPPLIER",
          pic_nama: safeStr(v?.pic_nama),
          no_tlp: safeStr(v?.no_tlp),
          email: safeStr(v?.email),
          alamat: safeStr(v?.alamat),
          kota: safeStr(v?.kota),
          bank: safeStr(v?.bank),
          no_rekening: safeStr(v?.no_rekening),
          no_rekening_masked:
            safeStr(v?.no_rekening_masked) || safeStr(v?.no_rekening),
          atas_nama: safeStr(v?.atas_nama),
          npwp: safeStr(v?.npwp),
          no_sbu_kualifikasi: safeStr(v?.no_sbu_kualifikasi),
          tarif_pph: safeStr(v?.tarif_pph),
          top_hari: safeStr(v?.top_hari) || "30",
          status: (safeStr(v?.status) as VendorStatus) || "PENDING_VERIFY",
          catatan: safeStr(v?.catatan),
          transaction_ready: Boolean(v?.transaction_ready),
          ap_ready: Boolean(v?.ap_ready),
          is_complete: Boolean(v?.is_complete),
          missing_transaction: Array.isArray(v?.missing_transaction)
            ? v.missing_transaction
            : [],
          missing_admin: Array.isArray(v?.missing_admin) ? v.missing_admin : [],
          missing_fields: Array.isArray(v?.missing_fields)
            ? v.missing_fields
            : [],
        })
      );

      setVendors(normalized);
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
        statusFilter === "ALL"
          ? true
          : statusFilter === "PO_READY"
          ? v.transaction_ready
          : statusFilter === "INCOMPLETE"
          ? !v.is_complete
          : safeStr(v.status).toUpperCase() === statusFilter;

      if (!matchStatus) return false;
      if (typeFilter !== "ALL" && v.vendor_type !== typeFilter) return false;
      if (!q) return true;

      return [
        v.vendor_id,
        v.nama_vendor,
        v.kategori,
        v.vendor_type,
        v.kota,
        v.pic_nama,
        v.npwp,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [vendors, search, statusFilter, typeFilter]);

  const stats = useMemo(() => {
    const total = vendors.length;
    const poReady = vendors.filter((v) => v.transaction_ready).length;
    const apReady = vendors.filter((v) => v.ap_ready).length;
    const withNpwp = vendors.filter((v) =>
      Boolean(safeStr(v.npwp).trim())
    ).length;
    const withSbu = vendors.filter((v) =>
      Boolean(safeStr(v.no_sbu_kualifikasi).trim())
    ).length;
    return { total, poReady, apReady, withNpwp, withSbu };
  }, [vendors]);

  function resetModalState() {
    setFormError(null);
    setDuplicates([]);
    setShowDuplicateWarning(false);
    touchedPphRef.current = false;
    touchedTopRef.current = false;
  }

  function openCreateModal() {
    setEditingRowNumber(null);
    setForm(EMPTY_FORM);
    resetModalState();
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
      status: item.status || "PENDING_VERIFY",
      catatan: item.catatan,
    });
    resetModalState();
    touchedPphRef.current = Boolean(safeStr(item.tarif_pph).trim());
    touchedTopRef.current = Boolean(safeStr(item.top_hari).trim());
    setModalOpen(true);
  }

  function handleCategoryChange(nextKategori: string) {
    setForm((prev) => {
      const defaults =
        CATEGORY_DEFAULTS[nextKategori] ?? CATEGORY_DEFAULTS["Material"];
      const next = { ...prev, kategori: nextKategori };
      if (!touchedPphRef.current && !safeStr(prev.tarif_pph).trim()) {
        next.tarif_pph = defaults.tarif_pph;
      }
      if (!touchedTopRef.current && !safeStr(prev.top_hari).trim()) {
        next.top_hari = defaults.top_hari;
      }
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.nama_vendor.trim()) {
      setFormError("Nama vendor wajib diisi.");
      return;
    }

    setSaving(true);
    setFormError(null);
    setShowDuplicateWarning(false);

    try {
      const isEdit = editingRowNumber !== null;
      const payload = isEdit
        ? { ...form, rowNumber: editingRowNumber }
        : { ...form };

      const res = await fetch("/api/purchasing/vendors", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json().catch(() => ({}));

      if (res.status === 409 && safeStr(json?.code) === "DUPLICATE_VENDOR") {
        const dup = json?.duplicate
          ? [json.duplicate as DuplicateCandidate]
          : [];
        setDuplicates(dup);
        setShowDuplicateWarning(true);
        return;
      }

      if (
        res.status === 422 &&
        safeStr(json?.code).startsWith("INCOMPLETE_VENDOR")
      ) {
        const missing = Array.isArray(json?.missing_fields)
          ? json.missing_fields.join(", ")
          : "";
        setFormError(
          `${safeStr(json?.message) || "Vendor belum lengkap."}${
            missing ? ` (${missing})` : ""
          }`
        );
        return;
      }

      if (!res.ok || !json?.success) {
        const errMsg =
          safeStr(json?.message) ||
          safeStr(json?.error) ||
          "Gagal menyimpan vendor.";
        throw new Error(errMsg);
      }

      setModalOpen(false);
      await loadVendors();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Gagal menyimpan.");
    } finally {
      setSaving(false);
    }
  }

  const modalReadiness = useMemo(() => {
    const missingTx: string[] = [];
    if (!safeStr(form.nama_vendor).trim()) missingTx.push("Nama Vendor");
    if (!safeStr(form.kategori).trim()) missingTx.push("Kategori");
    if (!safeStr(form.alamat).trim()) missingTx.push("Alamat");
    if (!safeStr(form.kota).trim()) missingTx.push("Kota");
    if (!safeStr(form.no_tlp).trim() && !safeStr(form.email).trim()) {
      missingTx.push("Telepon/Email");
    }

    const missingAdmin: string[] = [];
    if (!safeStr(form.npwp).trim()) missingAdmin.push("NPWP");
    if (!safeStr(form.tarif_pph).trim()) missingAdmin.push("PPh");
    if (!safeStr(form.bank).trim()) missingAdmin.push("Bank");
    if (!safeStr(form.no_rekening).trim()) missingAdmin.push("Rekening");
    if (!safeStr(form.atas_nama).trim()) missingAdmin.push("Atas Nama");

    return { missingTx, missingAdmin };
  }, [form]);

  const isEditing = editingRowNumber !== null;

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
            Master supplier &amp; subkon — sinkron langsung ke tab{" "}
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

      {/* KPI 2-Level */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Total Vendor</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {stats.total}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-sm">
          <p className="text-xs font-medium text-emerald-800">
            PO Ready (Min. Transaksi)
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">
            {stats.poReady}
          </p>
        </div>
        <div className="rounded-2xl border border-sky-200 bg-sky-50/50 p-4 shadow-sm">
          <p className="text-xs font-medium text-sky-800">
            AP Ready (Pajak &amp; Bank)
          </p>
          <p className="mt-1 text-2xl font-bold text-sky-700">
            {stats.apReady}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Terdaftar NPWP</p>
          <p className="mt-1 text-2xl font-bold text-indigo-700">
            {stats.withNpwp}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            Punya SBU / Kualifikasi
          </p>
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
            placeholder="Cari ID, nama vendor, kategori, kota, atau NPWP..."
            className="h-9 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500"
          >
            <option value="ALL">Semua Tipe</option>
            <option value="MATERIAL_SUPPLIER">Material Supplier</option>
            <option value="SUBCONTRACTOR">Subcontractor</option>
            <option value="SERVICE_PROVIDER">Service Provider</option>
            <option value="EQUIPMENT_RENTAL">Equipment Rental</option>
            <option value="GENERAL_SUPPLIER">General Supplier</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500"
          >
            <option value="ALL">Semua Status</option>
            <option value="PO_READY">PO Ready</option>
            <option value="PENDING_VERIFY">PENDING_VERIFY</option>
            <option value="APPROVED">APPROVED</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="SUSPENDED">SUSPENDED</option>
            <option value="INACTIVE">INACTIVE</option>
            <option value="BLACKLIST">BLACKLIST</option>
            <option value="INCOMPLETE">Belum Lengkap (Admin)</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Vendor &amp; Klasifikasi</th>
                <th className="px-4 py-3">PIC &amp; Kontak</th>
                <th className="px-4 py-3">Rekening (Masked)</th>
                <th className="px-4 py-3">Pajak / SBU</th>
                <th className="px-4 py-3 text-center">TOP</th>
                <th className="px-4 py-3 text-center">Status / Gate</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-10 text-center text-slate-400"
                  >
                    Memuat data vendor...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-10 text-center text-slate-400"
                  >
                    Tidak ada data vendor yang cocok.
                  </td>
                </tr>
              ) : (
                filtered.map((v) => (
                  <tr
                    key={`${v.rowNumber}-${v.vendor_id}`}
                    className="hover:bg-slate-50/70"
                  >
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold text-slate-900">
                      {v.vendor_id || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-slate-900">
                          {v.nama_vendor || "—"}
                        </span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                          {labelVendorType(v.vendor_type)}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500">
                        {v.kategori || "Umum"}
                        {v.kota ? ` · ${v.kota}` : ""}
                      </div>
                      {!v.transaction_ready &&
                        v.missing_transaction.length > 0 && (
                          <span className="mt-1 inline-flex items-center rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700 ring-1 ring-rose-200">
                            Kurang Syarat PO: {v.missing_transaction.join(", ")}
                          </span>
                        )}
                      {v.transaction_ready &&
                        !v.ap_ready &&
                        v.missing_admin.length > 0 && (
                          <span className="mt-1 inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 ring-1 ring-amber-200">
                            Kurang Admin/AP: {v.missing_admin.join(", ")}
                          </span>
                        )}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      <div className="font-medium">{v.pic_nama || "—"}</div>
                      <div className="text-slate-500">
                        {v.no_tlp || v.email || "—"}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      <div className="font-mono font-medium">
                        {v.bank ? `${v.bank} · ${v.no_rekening_masked}` : "—"}
                      </div>
                      <div className="text-slate-500">{v.atas_nama || ""}</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      <div>NPWP: {v.npwp || "—"}</div>
                      <div className="text-slate-500">
                        PPh: {v.tarif_pph || "—"}
                        {v.no_sbu_kualifikasi
                          ? ` · SBU: ${v.no_sbu_kualifikasi}`
                          : ""}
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
                        {v.status || "PENDING_VERIFY"}
                      </span>
                      <div className="mt-1 flex justify-center gap-1 text-[10px] font-semibold">
                        <span
                          className={
                            v.transaction_ready
                              ? "text-emerald-700"
                              : "text-rose-600"
                          }
                        >
                          {v.transaction_ready ? "PO ✓" : "PO ✕"}
                        </span>
                        <span className="text-slate-300">·</span>
                        <span
                          className={
                            v.ap_ready ? "text-sky-700" : "text-amber-700"
                          }
                        >
                          {v.ap_ready ? "AP ✓" : "AP !"}
                        </span>
                      </div>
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {isEditing ? "Edit Vendor" : "Tambah Vendor Baru"}
                </h2>
                <p className="text-xs text-slate-500">
                  {isEditing
                    ? `Baris Sheet #${editingRowNumber}`
                    : "ID vendor dibuat otomatis oleh server."}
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

              {(form.status === "ACTIVE" || form.status === "APPROVED") &&
                modalReadiness.missingTx.length > 0 && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                    <p className="font-semibold">
                      Syarat minimum PO belum lengkap:{" "}
                      {modalReadiness.missingTx.join(", ")}.
                    </p>
                  </div>
                )}

              {modalReadiness.missingTx.length === 0 &&
                modalReadiness.missingAdmin.length > 0 && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                    <p className="font-semibold">
                      Syarat PO sudah lengkap, namun data Finance/AP masih
                      kurang: {modalReadiness.missingAdmin.join(", ")}.
                    </p>
                  </div>
                )}

              {showDuplicateWarning && duplicates.length > 0 && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                  <p className="font-semibold">
                    Vendor terindikasi sudah terdaftar:
                  </p>
                  <ul className="mt-1 list-inside list-disc space-y-0.5">
                    {duplicates.map((d) => (
                      <li key={d.vendor_id || d.nama_vendor}>
                        {d.vendor_id || "—"} · {d.nama_vendor || "—"}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowDuplicateWarning(false);
                        setDuplicates([]);
                      }}
                      className="rounded-lg border border-rose-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-50"
                    >
                      Tutup &amp; Cek Ulang Data
                    </button>
                  </div>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    Vendor ID
                  </span>
                  <input
                    type="text"
                    value={
                      isEditing
                        ? form.vendor_id
                        : form.vendor_id || "AUTO (VND-xxxx)"
                    }
                    readOnly
                    className="mt-1 h-9 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-3 text-slate-600"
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
                  <span className="text-xs font-medium text-slate-600">
                    Kategori
                  </span>
                  <select
                    value={form.kategori}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 bg-white px-3"
                  >
                    <option value="Material">Material</option>
                    <option value="Subkon">Subkon</option>
                    <option value="Mandor">Mandor</option>
                    <option value="Sewa Alat">Sewa Alat</option>
                    <option value="Jasa">Jasa</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    PIC Nama
                  </span>
                  <input
                    type="text"
                    value={form.pic_nama}
                    onChange={(e) =>
                      setForm({ ...form, pic_nama: e.target.value })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    No. Telepon
                  </span>
                  <input
                    type="text"
                    value={form.no_tlp}
                    onChange={(e) =>
                      setForm({ ...form, no_tlp: e.target.value })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    Email
                  </span>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    Kota
                  </span>
                  <input
                    type="text"
                    value={form.kota}
                    onChange={(e) =>
                      setForm({ ...form, kota: e.target.value })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    TOP (Hari)
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={form.top_hari}
                    onChange={(e) => {
                      touchedTopRef.current = true;
                      setForm({ ...form, top_hari: e.target.value });
                    }}
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-medium text-slate-600">
                  Alamat
                </span>
                <input
                  type="text"
                  value={form.alamat}
                  onChange={(e) =>
                    setForm({ ...form, alamat: e.target.value })
                  }
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3"
                />
              </label>

              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    Bank
                  </span>
                  <input
                    type="text"
                    value={form.bank}
                    onChange={(e) =>
                      setForm({ ...form, bank: e.target.value })
                    }
                    placeholder="BCA / Mandiri / BNI"
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    No. Rekening
                  </span>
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
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-600">
                      Atas Nama
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setForm({ ...form, atas_nama: form.nama_vendor })
                      }
                      className="text-[10px] font-semibold text-indigo-600 hover:text-indigo-800"
                    >
                      Samakan dgn Nama Vendor
                    </button>
                  </div>
                  <input
                    type="text"
                    value={form.atas_nama}
                    onChange={(e) =>
                      setForm({ ...form, atas_nama: e.target.value })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-4">
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    NPWP
                  </span>
                  <input
                    type="text"
                    value={form.npwp}
                    onChange={(e) =>
                      setForm({ ...form, npwp: e.target.value })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    No. SBU
                  </span>
                  <input
                    type="text"
                    value={form.no_sbu_kualifikasi}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        no_sbu_kualifikasi: e.target.value,
                      })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    Tarif PPh
                  </span>
                  <input
                    type="text"
                    value={form.tarif_pph}
                    onChange={(e) => {
                      touchedPphRef.current = true;
                      setForm({ ...form, tarif_pph: e.target.value });
                    }}
                    placeholder="1.75% / 2.65% / 2%"
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    Status
                  </span>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value as VendorStatus,
                      })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 bg-white px-3"
                  >
                    <option value="PENDING_VERIFY">PENDING_VERIFY</option>
                    <option value="APPROVED">APPROVED</option>
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="SUSPENDED">SUSPENDED</option>
                    <option value="INACTIVE">INACTIVE</option>
                    <option value="BLACKLIST">BLACKLIST</option>
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-medium text-slate-600">
                  Catatan
                </span>
                <textarea
                  rows={2}
                  value={form.catatan}
                  onChange={(e) =>
                    setForm({ ...form, catatan: e.target.value })
                  }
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
