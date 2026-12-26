"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Download,
  ExternalLink,
  FileText,
  Plus,
  Printer,
  RefreshCw,
  Search,
  Upload,
  X,
} from "lucide-react";

import { exportToCsv } from "@/lib/export/csv";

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
  status_po?: string;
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
  no_po: string;
  pr_id: string;
  mr_id: string;
  project_id: string;
  vendor_id: string;
  kode_item: string;
  qty_po: number;
  harga_satuan: number;
  diskon: number;
  dpp: number;
  ppn_11: number;
  ongkir: number;
  total_po: number;
  tgl_kirim_est: string;
  status_po: string;
  file_url: string;
  created_at: string;
  status_terima?: string;
};

type PoSummary = {
  mr_ready_po: number;
  po_draft?: number;
  po_in_process: number;
  total_po_value: number;
  po_pending_approval: number;
  po_not_fully_received: number;
  active_vendors: number;
};

function safeStr(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

function toNum(v: unknown): number {
  const n = Number(String(v ?? "").replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

function formatRupiah(v: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(v) ? v : 0);
}

function poStatusBadge(status: string) {
  const s = safeStr(status).toUpperCase();
  if (s === "APPROVED" || s === "DONE" || s === "RECEIVED") {
    return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
  }
  if (s === "CANCELLED" || s === "REJECTED") {
    return "bg-rose-50 text-rose-700 ring-1 ring-rose-200";
  }
  if (s === "DRAFT") {
    return "bg-slate-100 text-slate-600 ring-1 ring-slate-200";
  }
  return "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200";
}

export default function PurchaseOrderPage() {
  const [mrItems, setMrItems] = useState<MrOption[]>([]);
  const [vendors, setVendors] = useState<VendorOption[]>([]);
  const [poList, setPoList] = useState<PoEntry[]>([]);
  const [summary, setSummary] = useState<PoSummary | null>(null);
  const [tabPoName, setTabPoName] = useState("PO_REGISTER");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [importing, setImporting] = useState(false);
  const [updatingPo, setUpdatingPo] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedMrRow, setSelectedMrRow] = useState<string>("");
  const [vendorId, setVendorId] = useState("");
  const [noPo, setNoPo] = useState("");
  const [prId, setPrId] = useState("");
  const [kodeItem, setKodeItem] = useState("");
  const [qtyPo, setQtyPo] = useState("1");
  const [hargaSatuan, setHargaSatuan] = useState("");
  const [diskon, setDiskon] = useState("0");
  const [ongkir, setOngkir] = useState("0");
  const [kenaPpn, setKenaPpn] = useState(true);
  const [tglKirimEst, setTglKirimEst] = useState("");
  const [statusPo, setStatusPo] = useState("SUBMITTED");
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
      if (json?.tab_po) setTabPoName(String(json.tab_po));
      setMrItems(Array.isArray(json?.mrItems) ? json.mrItems : []);
      setVendors(Array.isArray(json?.vendors) ? json.vendors : []);
      setPoList(Array.isArray(json?.poList) ? json.poList : []);
      setSummary(json?.summary ?? null);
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
    () =>
      mrItems.filter(
        (m) =>
          !m.linked_no_po &&
          safeStr(m.status_mr).trim().toUpperCase() === "APPROVED"
      ),
    [mrItems]
  );

  const pendingMrList = useMemo(
    () =>
      mrItems.filter(
        (m) =>
          !m.linked_no_po &&
          safeStr(m.status_mr).trim().toUpperCase() !== "APPROVED" &&
          safeStr(m.status_mr).trim().toUpperCase() !== "REJECTED" &&
          safeStr(m.status_mr).trim().toUpperCase() !== "CANCELLED"
      ),
    [mrItems]
  );

  const filteredPo = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return poList;
    return poList.filter((p) => {
      const vName = vendorMap.get(p.vendor_id)?.nama_vendor ?? "";
      return [
        p.no_po,
        p.pr_id,
        p.mr_id,
        p.project_id,
        p.vendor_id,
        vName,
        p.kode_item,
        p.status_po,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [poList, search, vendorMap]);

  const totalNilaiPo = useMemo(
    () => poList.reduce((acc, p) => acc + (Number(p.total_po) || 0), 0),
    [poList]
  );

  const calcPreview = useMemo(() => {
    const gross = Math.max(0, Math.round(toNum(qtyPo) * toNum(hargaSatuan)));
    const disc = Math.max(0, Math.min(Math.round(toNum(diskon)), gross));
    const dpp = Math.max(0, gross - disc);
    const ppn = kenaPpn ? Math.round(dpp * 0.11) : 0;
    const ship = Math.max(0, Math.round(toNum(ongkir)));
    return { dpp, ppn, ongkir: ship, total: dpp + ppn + ship };
  }, [qtyPo, hargaSatuan, diskon, ongkir, kenaPpn]);

  function openCreateModal(presetMr?: MrOption) {
    const targetMr = presetMr ?? openMrList[0];
    setFormError(null);
    setSelectedMrRow(targetMr ? String(targetMr.rowNumber) : "");
    setVendorId(targetMr?.linked_vendor_id || vendors[0]?.vendor_id || "");
    setNoPo("");
    setPrId("");
    setKodeItem("");
    setQtyPo(targetMr?.qty ? String(toNum(targetMr.qty) || 1) : "1");
    setHargaSatuan("");
    setDiskon("0");
    setOngkir("0");
    setKenaPpn(true);
    setTglKirimEst("");
    setStatusPo("SUBMITTED");
    setFileUrl("");
    setModalOpen(true);
  }

  function handleSelectMr(rowVal: string) {
    setSelectedMrRow(rowVal);
    const mr = openMrList.find((m) => String(m.rowNumber) === rowVal);
    if (mr?.qty) {
      setQtyPo(String(toNum(mr.qty) || 1));
    }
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
    if (toNum(qtyPo) <= 0) {
      setFormError("Qty PO harus lebih dari 0.");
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
          pr_id: prId.trim(),
          project_id: mr.project_id,
          vendor_id: vendorId,
          kode_item: kodeItem.trim(),
          no_po: noPo.trim(),
          qty_po: toNum(qtyPo),
          harga_satuan: toNum(hargaSatuan),
          diskon: toNum(diskon),
          ongkir: toNum(ongkir),
          kena_ppn: kenaPpn,
          tgl_kirim_est: tglKirimEst.trim(),
          status_po: statusPo,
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

  async function handlePoStatusAction(
    po: PoEntry,
    action: "PENDING_APPROVAL" | "APPROVED" | "ISSUED" | "REJECTED"
  ) {
    const actor = window.prompt(
      `Masukkan nama PIC / Approver untuk aksi ${action} pada ${po.no_po}:`
    );
    if (!actor || !actor.trim()) return;

    let note = "";
    if (action === "REJECTED") {
      const reason = window.prompt(`Alasan penolakan PO ${po.no_po} (wajib):`);
      if (!reason || !reason.trim()) return;
      note = reason.trim();
    }

    setUpdatingPo(po.no_po);
    setError(null);
    try {
      const res = await fetch("/api/purchasing/po/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          no_po: po.no_po,
          rowNumber: po.rowNumber,
          action,
          expectedStatus: po.status_po,
          actor: actor.trim(),
          note,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(safeStr(json?.error) || `Gagal mengubah status PO.`);
      }
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengubah status PO.");
    } finally {
      setUpdatingPo(null);
    }
  }

  function handleExportPoCsv() {
    exportToCsv({
      filename: `PO_REGISTER_${new Date().toLocaleDateString("en-CA", {
        timeZone: "Asia/Jakarta",
      })}`,
      rows: filteredPo,
      columns: [
        { header: "No. PO", value: (p) => p.no_po },
        { header: "PR ID", value: (p) => p.pr_id || "" },
        { header: "MR ID", value: (p) => p.mr_id },
        { header: "Proyek", value: (p) => p.project_id },
        { header: "Vendor ID", value: (p) => p.vendor_id },
        {
          header: "Nama Vendor",
          value: (p) => vendorMap.get(p.vendor_id)?.nama_vendor || "",
        },
        { header: "Kode Item", value: (p) => p.kode_item || "" },
        { header: "Qty PO", value: (p) => p.qty_po },
        { header: "Harga Satuan", value: (p) => p.harga_satuan },
        { header: "Diskon", value: (p) => p.diskon },
        { header: "DPP", value: (p) => p.dpp },
        { header: "PPN", value: (p) => p.ppn_11 },
        { header: "Ongkir", value: (p) => p.ongkir },
        { header: "Total PO", value: (p) => p.total_po },
        { header: "Est. Kirim", value: (p) => p.tgl_kirim_est || "" },
        { header: "Status PO", value: (p) => p.status_po },
        { header: "Status Logistik", value: (p) => p.status_terima || "" },
        { header: "Link File", value: (p) => p.file_url || "" },
      ],
    });
  }

  function handlePrintPo() {
    window.print();
  }

  async function handleImportPoFile(file: File | null) {
    if (!file) return;
    setImporting(true);
    setError(null);

    try {
      const text = await file.text();
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

      if (lines.length < 2) {
        throw new Error("File CSV kosong atau tidak memiliki baris data.");
      }

      const headers = lines[0]
        .split(",")
        .map((h) => h.trim().toLowerCase().replace(/^"|"$/g, ""));

      const rows = lines.slice(1).map((line) => {
        const cols = line.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
        const obj: Record<string, string> = {};
        headers.forEach((h, i) => {
          obj[h] = cols[i] ?? "";
        });
        return obj;
      });

      const res = await fetch("/api/purchasing/po/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows }),
      });

      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(safeStr(json?.error) || "Gagal import CSV PO.");
      }

      const errPreview =
        Array.isArray(json?.errors) && json.errors.length > 0
          ? `\nCatatan error:\n${json.errors.slice(0, 5).join("\n")}`
          : "";

      alert(
        `Import selesai: ${json.imported ?? 0} masuk, ${json.skipped ?? 0} dilewati (duplikat).${errPreview}`
      );
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal import CSV PO.");
    } finally {
      setImporting(false);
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
            Simpan ke tab <code>{tabPoName}</code> dan sinkronkan tracking ke{" "}
            <code>LOGISTIK</code>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            <Upload className="h-3.5 w-3.5" />
            {importing ? "Importing..." : "Import CSV"}
            <input
              type="file"
              accept=".csv"
              disabled={importing}
              className="hidden"
              onChange={(e) => {
                void handleImportPoFile(e.target.files?.[0] ?? null);
                e.currentTarget.value = "";
              }}
            />
          </label>

          <button
            type="button"
            onClick={handleExportPoCsv}
            disabled={loading || filteredPo.length === 0}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>

          <button
            type="button"
            onClick={handlePrintPo}
            disabled={loading || filteredPo.length === 0}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / PDF
          </button>

          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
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

      {/* KPI Strip 6 kolom */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-medium text-slate-500">MR Siap PO</p>
          <p className="mt-1 text-2xl font-bold text-amber-700">
            {summary?.mr_ready_po ?? openMrList.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-medium text-slate-500">PO Draft</p>
          <p className="mt-1 text-2xl font-bold text-slate-700">
            {summary?.po_draft ??
              poList.filter((p) => p.status_po.toUpperCase() === "DRAFT").length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-medium text-slate-500">
            Menunggu Approval
          </p>
          <p className="mt-1 text-2xl font-bold text-indigo-700">
            {summary?.po_pending_approval ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-medium text-slate-500">PO Terbit</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {summary?.po_in_process ?? poList.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-medium text-slate-500">Total Nilai PO</p>
          <p className="mt-1 text-lg font-bold tabular-nums text-slate-900">
            {formatRupiah(summary?.total_po_value ?? totalNilaiPo)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-medium text-slate-500">
            Belum Diterima Lengkap
          </p>
          <p className="mt-1 text-2xl font-bold text-rose-700">
            {summary?.po_not_fully_received ?? 0}
          </p>
          <p className="mt-0.5 text-[10px] text-slate-400">
            Vendor aktif: {summary?.active_vendors ?? vendors.length}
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
            Antrean MR Siap Terbit PO ({openMrList.length})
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
                    Semua MR approved sudah terikat ke PO.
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
                    <td className="px-4 py-2.5 text-slate-800">
                      {m.nama_item || "—"}
                    </td>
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

      {/* MR Menunggu Approval (transparansi, tanpa tombol Terbitkan PO) */}
      {pendingMrList.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-amber-200 bg-amber-50/40 shadow-sm">
          <div className="border-b border-amber-200 bg-amber-50 px-5 py-3">
            <h2 className="text-sm font-semibold text-amber-900">
              MR Menunggu Approval ({pendingMrList.length}) — belum bisa diterbitkan PO
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-amber-200 text-[11px] font-semibold uppercase tracking-wider text-amber-800">
                  <th className="px-4 py-2.5">MR ID</th>
                  <th className="px-4 py-2.5">Proyek</th>
                  <th className="px-4 py-2.5">Item</th>
                  <th className="px-4 py-2.5 text-right">Qty</th>
                  <th className="px-4 py-2.5 text-center">Status MR</th>
                  <th className="px-4 py-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-amber-100">
                {pendingMrList.slice(0, 15).map((m) => (
                  <tr key={m.rowNumber}>
                    <td className="whitespace-nowrap px-4 py-2.5 font-mono font-semibold text-slate-900">
                      {m.mr_id}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-slate-700">
                      {m.project_id}
                    </td>
                    <td className="px-4 py-2.5 text-slate-700">
                      {m.nama_item || "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-right tabular-nums text-slate-700">
                      {m.qty} {m.satuan}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-center font-semibold text-amber-700">
                      {m.status_mr}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-right">
                      <Link
                        href={`/dashboard/purchasing/mr?mr_id=${encodeURIComponent(
                          m.mr_id
                        )}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-100"
                      >
                        Review MR
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Daftar PO Terbit */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Daftar PO Terbit
            </h2>
            <p className="text-xs text-slate-500">
              Sumber: tab <code>{tabPoName}</code>
            </p>
          </div>
          <div className="relative w-full sm:w-72 print:hidden">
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
          <table className="w-full min-w-[960px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">No. PO</th>
                <th className="px-4 py-3">MR / PR</th>
                <th className="px-4 py-3">Proyek</th>
                <th className="px-4 py-3">Vendor</th>
                <th className="px-4 py-3 text-right">Total PO</th>
                <th className="px-4 py-3">Est. Kirim</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPo.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                    Belum ada PO tercatat di {tabPoName}.
                  </td>
                </tr>
              ) : (
                filteredPo.map((p) => {
                  const vendor = vendorMap.get(p.vendor_id);
                  return (
                    <tr
                      key={`${p.rowNumber}-${p.no_po}`}
                      className="hover:bg-slate-50/70"
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold text-slate-900">
                        {p.no_po}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-700">
                        <div>{p.mr_id || "—"}</div>
                        {p.pr_id && (
                          <div className="text-[11px] text-slate-400">
                            PR: {p.pr_id}
                          </div>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs font-medium text-slate-700">
                        {p.project_id || "—"}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700">
                        {vendor?.nama_vendor || p.vendor_id || "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-xs font-semibold text-slate-900">
                        {formatRupiah(p.total_po)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                        {p.tgl_kirim_est || "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-center">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${poStatusBadge(
                            p.status_po
                          )}`}
                        >
                          {p.status_po || "SUBMITTED"}
                        </span>
                        {p.status_terima && (
                          <div
                            className="mt-1 max-w-[160px] truncate text-[10px] text-slate-500"
                            title={p.status_terima}
                          >
                            {p.status_terima}
                          </div>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {p.status_po.toUpperCase() === "DRAFT" && (
                            <button
                              type="button"
                              disabled={updatingPo === p.no_po}
                              onClick={() =>
                                handlePoStatusAction(p, "PENDING_APPROVAL")
                              }
                              className="rounded-lg border border-indigo-200 bg-indigo-50 px-2 py-1.5 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
                            >
                              Ajukan
                            </button>
                          )}
                          {["PENDING_APPROVAL", "SUBMITTED"].includes(
                            p.status_po.toUpperCase()
                          ) && (
                            <>
                              <button
                                type="button"
                                disabled={updatingPo === p.no_po}
                                onClick={() =>
                                  handlePoStatusAction(p, "APPROVED")
                                }
                                className="rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                disabled={updatingPo === p.no_po}
                                onClick={() =>
                                  handlePoStatusAction(p, "REJECTED")
                                }
                                className="rounded-lg border border-rose-200 bg-rose-50 px-2 py-1.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {p.status_po.toUpperCase() === "APPROVED" && (
                            <button
                              type="button"
                              disabled={updatingPo === p.no_po}
                              onClick={() =>
                                handlePoStatusAction(p, "ISSUED")
                              }
                              className="rounded-lg bg-slate-900 px-2 py-1.5 text-[11px] font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                            >
                              Issue PO
                            </button>
                          )}
                          {p.file_url && /^https?:\/\//i.test(p.file_url) && (
                            <a
                              href={p.file_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50"
                            >
                              PDF
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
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
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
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
                  onChange={(e) => handleSelectMr(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3"
                >
                  <option value="">-- Pilih MR --</option>
                  {openMrList.map((m) => (
                    <option key={m.rowNumber} value={String(m.rowNumber)}>
                      {m.mr_id} · {m.project_id} · {m.nama_item} ({m.qty}{" "}
                      {m.satuan})
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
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
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    PR ID (Opsional)
                  </span>
                  <input
                    type="text"
                    value={prId}
                    onChange={(e) => setPrId(e.target.value)}
                    placeholder="PR-..."
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    Kode Item (Opsional)
                  </span>
                  <input
                    type="text"
                    value={kodeItem}
                    onChange={(e) => setKodeItem(e.target.value)}
                    placeholder="MAT-..."
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    Status PO
                  </span>
                  <select
                    value={statusPo}
                    onChange={(e) => setStatusPo(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3"
                  >
                    <option value="SUBMITTED">SUBMITTED</option>
                    <option value="DRAFT">DRAFT</option>
                    <option value="APPROVED">APPROVED</option>
                  </select>
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-4">
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    Qty PO *
                  </span>
                  <input
                    type="number"
                    step="any"
                    min="0.01"
                    required
                    value={qtyPo}
                    onChange={(e) => setQtyPo(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    Harga Satuan (Rp)
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={hargaSatuan}
                    onChange={(e) => setHargaSatuan(e.target.value)}
                    placeholder="0"
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    Diskon (Rp)
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={diskon}
                    onChange={(e) => setDiskon(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    Ongkir (Rp)
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={ongkir}
                    onChange={(e) => setOngkir(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-3 text-xs ring-1 ring-slate-200/70">
                <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={kenaPpn}
                    onChange={(e) => setKenaPpn(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                  />
                  Hitung PPN 11% otomatis
                </label>
                <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-slate-700">
                  <span>
                    DPP: <strong>{formatRupiah(calcPreview.dpp)}</strong>
                  </span>
                  <span>
                    PPN: <strong>{formatRupiah(calcPreview.ppn)}</strong>
                  </span>
                  <span className="text-indigo-700">
                    Total: <strong>{formatRupiah(calcPreview.total)}</strong>
                  </span>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    Estimasi Tgl Kirim
                  </span>
                  <input
                    type="date"
                    value={tglKirimEst}
                    onChange={(e) => setTglKirimEst(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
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
              </div>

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
