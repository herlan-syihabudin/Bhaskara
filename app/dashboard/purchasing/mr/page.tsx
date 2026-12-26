"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  ClipboardList,
  Download,
  ExternalLink,
  Eye,
  Plus,
  Printer,
  RefreshCw,
  Search,
  X,
  XCircle,
} from "lucide-react";

import { exportToCsv } from "@/lib/export/csv";
import { printMrFormalReport } from "@/lib/purchasing/mrExport";

type MrItem = {
  rowNumber: number;
  mr_id: string;
  tanggal: string;
  project_id: string;
  project_name?: string;
  nama_item: string;
  qty: string;
  satuan: string;
  prioritas: string;
  status: string;
  requester?: string;
  tgl_dibutuhkan?: string;
  file_url?: string;
  catatan?: string;
  no_po: string;
  status_terima: string;
  qty_requested?: number;
  qty_ordered?: number;
  qty_received?: number;
  qty_outstanding?: number;
  fulfillment_status?: "OPEN" | "PARTIAL" | "COMPLETE";
  status_baku?: string;
  aging_hours?: number | null;
  aging_label?: string;
  is_stalled?: boolean;
  is_overdue?: boolean;
  source_type?: "OPERATIONAL" | "BACKFILL";
};

type MasterItemOption = {
  kode_item?: string;
  nama_item: string;
  satuan_utama?: string;
};

type MrSummary = {
  total: number;
  pending_review: number;
  approved: number;
  po_issued: number;
  received: number;
  rejected: number;
  overdue: number;
  stalled: number;
  partial: number;
};

function safeStr(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

function statusBadge(status: string) {
  const s = safeStr(status).toUpperCase();
  if (["RECEIVED", "DONE", "SELESAI", "CLOSED"].includes(s)) {
    return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
  }
  if (s === "APPROVED") {
    return "bg-sky-50 text-sky-700 ring-1 ring-sky-200";
  }
  if (["ORDERED", "PO_ISSUED"].includes(s)) {
    return "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200";
  }
  if (["REJECTED", "CANCELLED", "CANCELED"].includes(s)) {
    return "bg-rose-50 text-rose-700 ring-1 ring-rose-200";
  }
  return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
}

function formatQty(value: string) {
  const n = Number(value);
  return Number.isFinite(n) ? n.toLocaleString("id-ID") : value || "0";
}

const PENDING_REVIEW_STATES = [
  "PENDING",
  "PENDING_REVIEW",
  "SUBMITTED",
  "UNDER_REVIEW",
  "",
];

export default function MaterialRequestPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500">
          Memuat Material Request...
        </div>
      }
    >
      <MaterialRequestContent />
    </Suspense>
  );
}

function MaterialRequestContent() {
  const searchParams = useSearchParams();

  const [items, setItems] = useState<MrItem[]>([]);
  const [projects, setProjects] = useState<string[]>([]);
  const [masterItems, setMasterItems] = useState<MasterItemOption[]>([]);
  const [summary, setSummary] = useState<MrSummary | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [projectFilter, setProjectFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [onlyOverdue, setOnlyOverdue] = useState(false);
  const [onlyPartial, setOnlyPartial] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [detailMr, setDetailMr] = useState<MrItem | null>(null);

  const [actor, setActor] = useState("");
  const [reviewNote, setReviewNote] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [allowEmptyNeedBy, setAllowEmptyNeedBy] = useState(false);

  const [tanggal, setTanggal] = useState(
    () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" })
  );
  const [projectId, setProjectId] = useState("");
  const [namaItem, setNamaItem] = useState("");
  const [qty, setQty] = useState("");
  const [satuan, setSatuan] = useState("UNIT");
  const [prioritas, setPrioritas] = useState("NORMAL");
  const [requester, setRequester] = useState("");
  const [tglDibutuhkan, setTglDibutuhkan] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [catatan, setCatatan] = useState("");

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [mrRes, itemsRes] = await Promise.all([
        fetch("/api/purchasing/mr", { cache: "no-store" }),
        fetch("/api/purchasing/items?status=Active", {
          cache: "no-store",
        }).catch(() => null),
      ]);

      const json = await mrRes.json().catch(() => null);

      if (!mrRes.ok) {
        throw new Error(safeStr(json?.error) || `HTTP ${mrRes.status}`);
      }

      const list: MrItem[] = Array.isArray(json?.items) ? json.items : [];
      const projList: string[] = Array.isArray(json?.projects)
        ? json.projects
        : [];

      setItems(list);
      setSummary((json?.summary as MrSummary | undefined) ?? null);
      setProjects(projList);
      setProjectId((prev) => prev || projList[0] || "");

      if (itemsRes?.ok) {
        const itemsJson = await itemsRes.json().catch(() => null);
        const rawList = Array.isArray(itemsJson?.items)
          ? itemsJson.items
          : Array.isArray(itemsJson)
            ? itemsJson
            : [];

        const options: MasterItemOption[] = rawList
          .map((row: Record<string, unknown>) => ({
            kode_item: safeStr(row?.kode_item ?? row?.kodeItem).trim(),
            nama_item: safeStr(row?.nama_item ?? row?.namaItem).trim(),
            satuan_utama: safeStr(
              row?.satuan_utama ?? row?.satuanUtama ?? row?.satuan
            ).trim(),
          }))
          .filter((item: MasterItemOption) => Boolean(item.nama_item));

        setMasterItems(options);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat MR.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    const qStatus = safeStr(searchParams.get("status")).trim().toUpperCase();
    const qMrId = safeStr(searchParams.get("mr_id")).trim();
    if (qStatus) {
      setStatusFilter(qStatus === "PENDING" ? "PENDING_REVIEW" : qStatus);
    }
    if (qMrId) {
      setSearch(qMrId);
    }
  }, [searchParams]);

  useEffect(() => {
    const qMrId = safeStr(searchParams.get("mr_id")).trim().toUpperCase();
    if (!qMrId || items.length === 0) return;
    const found = items.find(
      (m) => safeStr(m.mr_id).toUpperCase() === qMrId
    );
    if (found) setDetailMr(found);
  }, [searchParams, items]);

  const masterSatuanMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of masterItems) {
      if (item.satuan_utama) {
        map.set(item.nama_item.toLowerCase(), item.satuan_utama);
      }
    }
    return map;
  }, [masterItems]);

  function handleNamaItemChange(value: string) {
    setNamaItem(value);
    const matched = masterSatuanMap.get(value.trim().toLowerCase());
    if (matched) setSatuan(matched);
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((m) => {
      if (projectFilter !== "ALL" && m.project_id !== projectFilter) {
        return false;
      }
      const stBaku = safeStr(m.status_baku || m.status).toUpperCase();
      if (statusFilter !== "ALL") {
        const isPendingMatch =
          statusFilter === "PENDING_REVIEW" &&
          PENDING_REVIEW_STATES.includes(stBaku);
        if (
          !isPendingMatch &&
          stBaku !== statusFilter &&
          safeStr(m.status).toUpperCase() !== statusFilter
        ) {
          return false;
        }
      }
      if (onlyOverdue && !m.is_overdue) return false;
      if (onlyPartial && m.fulfillment_status !== "PARTIAL") return false;
      if (!q) return true;
      return [
        m.mr_id,
        m.project_id,
        m.project_name,
        m.nama_item,
        m.requester,
        m.catatan,
        m.no_po,
        m.prioritas,
      ]
        .map(safeStr)
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [
    items,
    search,
    projectFilter,
    statusFilter,
    onlyOverdue,
    onlyPartial,
  ]);

  const stats = useMemo(() => {
    const total = items.length;
    const pending = items.filter((m) =>
      PENDING_REVIEW_STATES.includes(safeStr(m.status).toUpperCase())
    ).length;
    const approved = items.filter(
      (m) => safeStr(m.status).toUpperCase() === "APPROVED"
    ).length;
    const ordered = items.filter((m) =>
      ["ORDERED", "PO_ISSUED"].includes(safeStr(m.status).toUpperCase())
    ).length;
    return { total, pending, approved, ordered };
  }, [items]);

  function handleExportCsv() {
    exportToCsv({
      filename: `MR_${projectFilter}_${new Date().toLocaleDateString("en-CA", {
        timeZone: "Asia/Jakarta",
      })}`,
      rows: filtered,
      columns: [
        { header: "No. MR", value: (m) => m.mr_id },
        { header: "Tanggal", value: (m) => m.tanggal },
        { header: "Kode Proyek", value: (m) => m.project_id },
        { header: "Nama Proyek", value: (m) => m.project_name || "" },
        { header: "Nama Item", value: (m) => m.nama_item },
        { header: "Qty", value: (m) => m.qty },
        { header: "Satuan", value: (m) => m.satuan },
        { header: "Prioritas", value: (m) => m.prioritas },
        { header: "Status", value: (m) => m.status },
        { header: "Status Baku", value: (m) => m.status_baku || m.status },
        { header: "Qty Diminta", value: (m) => m.qty_requested ?? m.qty },
        { header: "Qty PO", value: (m) => m.qty_ordered ?? 0 },
        { header: "Qty GR", value: (m) => m.qty_received ?? 0 },
        { header: "Outstanding", value: (m) => m.qty_outstanding ?? "" },
        { header: "Pemenuhan", value: (m) => m.fulfillment_status || "OPEN" },
        { header: "Sumber", value: (m) => m.source_type || "OPERATIONAL" },
        { header: "Requester", value: (m) => m.requester || "" },
        { header: "Tgl Dibutuhkan", value: (m) => m.tgl_dibutuhkan || "" },
        { header: "No. PO", value: (m) => m.no_po || "" },
        { header: "Catatan", value: (m) => m.catatan || "" },
      ],
    });
  }

  function handlePrintPdf() {
    printMrFormalReport(
      filtered.map((m) => ({
        mr_id: m.mr_id,
        tanggal: m.tanggal,
        project_id: m.project_id,
        project_name: m.project_name,
        nama_item: m.nama_item,
        qty: Number(m.qty) || 0,
        satuan: m.satuan,
        prioritas: m.prioritas,
        status: m.status,
        requester: m.requester || "",
        tgl_dibutuhkan: m.tgl_dibutuhkan || "",
        catatan: m.catatan || "",
      })),
      `Proyek: ${projectFilter} · Status: ${statusFilter}`
    );
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!projectId.trim() || !namaItem.trim()) {
      setFormError("Kode Proyek dan Nama Item wajib diisi.");
      return;
    }
    const qtyNum = Number(qty);
    if (!Number.isFinite(qtyNum) || qtyNum <= 0) {
      setFormError("Qty harus lebih dari 0.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const res = await fetch("/api/purchasing/mr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tanggal,
          project_id: projectId.trim(),
          nama_item: namaItem.trim(),
          qty: qtyNum,
          satuan: satuan.trim() || "UNIT",
          prioritas,
          requester: requester.trim(),
          tgl_dibutuhkan: tglDibutuhkan.trim(),
          file_url: fileUrl.trim(),
          catatan: catatan.trim(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(safeStr(json?.error) || "Gagal mengajukan MR.");
      }
      setNamaItem("");
      setQty("");
      setRequester("");
      setTglDibutuhkan("");
      setFileUrl("");
      setCatatan("");
      setFormError(null);
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Gagal menyimpan MR."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleMrDecision(action: "APPROVED" | "REJECTED") {
    if (!detailMr) return;
    if (!actor.trim()) {
      setError("Nama approver wajib diisi.");
      return;
    }
    if (action === "REJECTED" && !reviewNote.trim()) {
      setError("Alasan penolakan wajib diisi.");
      return;
    }
    if (
      action === "APPROVED" &&
      !safeStr(detailMr.tgl_dibutuhkan).trim() &&
      !allowEmptyNeedBy
    ) {
      setError(
        "Tanggal Dibutuhkan kosong. Centang pengecualian Need-by Date atau lengkapi dulu."
      );
      return;
    }
    const confirmed = window.confirm(
      action === "APPROVED"
        ? `Setujui Material Request ${detailMr.mr_id}?`
        : `Tolak Material Request ${detailMr.mr_id}?`
    );
    if (!confirmed) return;
    setUpdatingStatus(true);
    setError(null);
    try {
      const res = await fetch("/api/purchasing/mr/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rowNumber: detailMr.rowNumber,
          mr_id: detailMr.mr_id,
          action,
          actor: actor.trim(),
          note: reviewNote.trim(),
          expectedStatus: detailMr.status_baku || detailMr.status,
          allowEmptyNeedBy,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          safeStr(json?.error) || "Gagal memperbarui status MR."
        );
      }
      setDetailMr(null);
      setReviewNote("");
      setAllowEmptyNeedBy(false);
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memproses approval."
      );
    } finally {
      setUpdatingStatus(false);
    }
  }

  function openNewMr() {
    setFormError(null);
    setModalOpen(true);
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
            <ClipboardList className="h-6 w-6 text-indigo-600" />
            Material Request (MR)
          </h1>
          <p className="text-sm text-slate-500">
            Input dan monitoring permintaan material dari proyek.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard/purchasing/po"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Antrean PO
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={loading || filtered.length === 0}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={handlePrintPdf}
            disabled={loading || filtered.length === 0}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / PDF
          </button>
          <button
            type="button"
            onClick={() => void loadData()}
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
            onClick={openNewMr}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            Ajukan MR
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {[
          { label: "Total MR", value: summary?.total ?? stats.total, color: "text-slate-900" },
          { label: "Pending Review", value: summary?.pending_review ?? stats.pending, color: "text-amber-700" },
          { label: "Approved", value: summary?.approved ?? stats.approved, color: "text-sky-700" },
          { label: "PO Issued", value: summary?.po_issued ?? stats.ordered, color: "text-indigo-700" },
          { label: "Received", value: summary?.received ?? 0, color: "text-emerald-700" },
          { label: "Overdue", value: summary?.overdue ?? 0, color: "text-rose-700" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <p className="text-xs font-medium text-slate-500">{stat.label}</p>
            <p className={`mt-1 text-2xl font-bold tabular-nums ${stat.color}`}>
              {loading ? "—" : stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => {
            setOnlyOverdue(false);
            setOnlyPartial(false);
            setStatusFilter("PENDING_REVIEW");
          }}
          className="rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-left transition hover:shadow-sm"
        >
          <p className="text-[11px] font-semibold text-amber-800">Menunggu Review</p>
          <p className="mt-1 text-lg font-bold tabular-nums text-amber-900">
            {summary?.pending_review ?? stats.pending} MR
          </p>
        </button>
        <button
          type="button"
          onClick={() => {
            setOnlyOverdue(false);
            setOnlyPartial(false);
            setStatusFilter("APPROVED");
          }}
          className="rounded-xl border border-sky-200 bg-sky-50/60 p-3 text-left transition hover:shadow-sm"
        >
          <p className="text-[11px] font-semibold text-sky-800">Siap Terbit PO</p>
          <p className="mt-1 text-lg font-bold tabular-nums text-sky-900">
            {summary?.approved ?? stats.approved} MR
          </p>
        </button>
        <button
          type="button"
          onClick={() => {
            setStatusFilter("ALL");
            setOnlyPartial(false);
            setOnlyOverdue((v) => !v);
          }}
          className={`rounded-xl border p-3 text-left transition hover:shadow-sm ${
            onlyOverdue ? "border-rose-400 bg-rose-100" : "border-rose-200 bg-rose-50/60"
          }`}
        >
          <p className="text-[11px] font-semibold text-rose-800">MR Overdue</p>
          <p className="mt-1 text-lg font-bold tabular-nums text-rose-900">
            {summary?.overdue ?? 0} MR
          </p>
        </button>
        <button
          type="button"
          onClick={() => {
            setStatusFilter("ALL");
            setOnlyOverdue(false);
            setOnlyPartial((v) => !v);
          }}
          className={`rounded-xl border p-3 text-left transition hover:shadow-sm ${
            onlyPartial ? "border-indigo-400 bg-indigo-100" : "border-indigo-200 bg-indigo-50/60"
          }`}
        >
          <p className="text-[11px] font-semibold text-indigo-800">Pemenuhan Parsial</p>
          <p className="mt-1 text-lg font-bold tabular-nums text-indigo-900">
            {summary?.partial ?? 0} MR
          </p>
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari MR ID, proyek, item, requester, atau No. PO..."
            className="h-9 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-indigo-500"
          />
        </div>
        <select
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700"
        >
          <option value="ALL">Semua Proyek</option>
          {projects.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700"
        >
          <option value="ALL">Semua Status</option>
          <option value="PENDING_REVIEW">PENDING REVIEW</option>
          <option value="APPROVED">APPROVED</option>
          <option value="REJECTED">REJECTED</option>
          <option value="ORDERED">ORDERED</option>
          <option value="PO_ISSUED">PO_ISSUED</option>
          <option value="PARTIALLY_ORDERED">PARTIALLY ORDERED</option>
          <option value="PARTIALLY_RECEIVED">PARTIALLY RECEIVED</option>
          <option value="RECEIVED">RECEIVED</option>
          <option value="CLOSED">CLOSED</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1120px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">MR ID</th>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Proyek</th>
                <th className="px-4 py-3">Nama Item</th>
                <th className="px-4 py-3 text-right">Qty</th>
                <th className="px-4 py-3 text-center">Prioritas</th>
                <th className="px-4 py-3">Requester</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3">No. PO</th>
                <th className="px-4 py-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={10} className="px-5 py-10 text-center text-slate-400">
                    Memuat data Material Request...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-5 py-10 text-center text-slate-400">
                    Tidak ada MR yang cocok.
                  </td>
                </tr>
              ) : (
                filtered.map((m) => {
                  const status = safeStr(m.status).toUpperCase();
                  const statusBaku = safeStr(m.status_baku || m.status).toUpperCase();
                  const canReview = PENDING_REVIEW_STATES.includes(status);
                  const noPo = safeStr(m.no_po).trim();
                  return (
                    <tr
                      key={`${m.rowNumber}-${m.mr_id}`}
                      className="hover:bg-slate-50/70"
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold text-slate-900">
                        {m.mr_id || "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                        {m.tanggal || "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs font-medium text-slate-800">
                        <div>{m.project_id || "—"}</div>
                        {m.project_name && (
                          <div className="text-[11px] font-normal text-slate-500">
                            {m.project_name}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-900">
                        <div className="flex items-center gap-1.5">
                          <span className="font-medium">{m.nama_item || "—"}</span>
                          {m.source_type === "BACKFILL" && (
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                              BACKFILL
                            </span>
                          )}
                        </div>
                        {m.catatan && (
                          <div className="max-w-xs truncate text-[11px] text-slate-500">
                            {m.catatan}
                          </div>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right text-xs tabular-nums text-slate-700">
                        <div className="font-medium">
                          {formatQty(m.qty)} {m.satuan}
                        </div>
                        {(m.qty_ordered ?? 0) > 0 || (m.qty_received ?? 0) > 0 ? (
                          <div className="text-[10px] text-slate-500">
                            PO: {m.qty_ordered ?? 0} · GR: {m.qty_received ?? 0} ·{" "}
                            {m.fulfillment_status || "OPEN"}
                          </div>
                        ) : null}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-center text-xs font-semibold text-slate-600">
                        {m.prioritas || "NORMAL"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                        <div>{m.requester || "—"}</div>
                        {m.tgl_dibutuhkan && (
                          <div className="text-[11px] text-slate-400">
                            Butuh: {m.tgl_dibutuhkan}
                          </div>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-center">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusBadge(
                            m.status_baku || m.status
                          )}`}
                        >
                          {m.status_baku || m.status || "PENDING"}
                        </span>
                        {m.is_overdue && (
                          <div className="mt-1 text-[10px] font-semibold text-rose-600">
                            OVERDUE
                            {m.aging_label ? ` · ${m.aging_label}` : ""}
                          </div>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-700">
                        {noPo ? (
                          <Link
                            href={`/dashboard/logistik/${encodeURIComponent(
                              m.project_id
                            )}`}
                            className="font-mono font-medium text-indigo-600 underline"
                          >
                            {noPo}
                          </Link>
                        ) : (
                          <span className="text-slate-400">Belum ada PO</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setReviewNote("");
                              setAllowEmptyNeedBy(false);
                              setDetailMr(m);
                            }}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Review
                          </button>
                          {statusBaku === "APPROVED" && !noPo && (
                            <Link
                              href={`/dashboard/purchasing/po?mr_id=${encodeURIComponent(
                                m.mr_id
                              )}&project_id=${encodeURIComponent(
                                m.project_id
                              )}&item=${encodeURIComponent(
                                m.nama_item
                              )}&qty=${encodeURIComponent(m.qty)}`}
                              className="inline-flex h-8 items-center gap-1 rounded-lg bg-indigo-600 px-2.5 text-xs font-semibold text-white hover:bg-indigo-700"
                            >
                              Ke PO
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                          )}
                          {!canReview && statusBaku !== "APPROVED" && (
                            <span className="text-[11px] text-slate-400">—</span>
                          )}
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-lg font-bold text-slate-900">
                Ajukan Material Request (MR)
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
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
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">Tanggal *</span>
                  <input
                    type="date"
                    required
                    value={tanggal}
                    onChange={(e) => setTanggal(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    Kode Proyek *
                  </span>
                  <select
                    required
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3"
                  >
                    <option value="">Pilih proyek</option>
                    {projects.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="block">
                <span className="text-xs font-medium text-slate-600">
                  Nama Item / Material *
                </span>
                <input
                  type="text"
                  list="master-item-options"
                  required
                  value={namaItem}
                  onChange={(e) => handleNamaItemChange(e.target.value)}
                  placeholder="Pilih dari Master Item Active atau ketik manual"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                />
                <datalist id="master-item-options">
                  {masterItems.map((m, idx) => (
                    <option
                      key={`${m.kode_item || "item"}-${idx}`}
                      value={m.nama_item}
                    >
                      {m.kode_item
                        ? `${m.kode_item} (${m.satuan_utama || "UNIT"})`
                        : ""}
                    </option>
                  ))}
                </datalist>
              </label>
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">Qty *</span>
                  <input
                    type="number"
                    step="any"
                    min="0.01"
                    required
                    value={qty}
                    onChange={(e) => setQty(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">Satuan</span>
                  <input
                    type="text"
                    value={satuan}
                    onChange={(e) => setSatuan(e.target.value)}
                    placeholder="UNIT / ROLL / SAK"
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">Prioritas</span>
                  <select
                    value={prioritas}
                    onChange={(e) => setPrioritas(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3"
                  >
                    <option value="NORMAL">NORMAL</option>
                    <option value="URGENT">URGENT</option>
                    <option value="LOW">LOW</option>
                  </select>
                </label>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">Requester</span>
                  <input
                    type="text"
                    value={requester}
                    onChange={(e) => setRequester(e.target.value)}
                    placeholder="Nama / Site Engineer"
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    Tanggal Dibutuhkan
                  </span>
                  <input
                    type="date"
                    value={tglDibutuhkan}
                    onChange={(e) => setTglDibutuhkan(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
              </div>
              <label className="block">
                <span className="text-xs font-medium text-slate-600">
                  Link Lampiran / File URL
                </span>
                <input
                  type="url"
                  value={fileUrl}
                  onChange={(e) => setFileUrl(e.target.value)}
                  placeholder="https://drive.google.com/..."
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-600">Catatan</span>
                <textarea
                  rows={2}
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  placeholder="Spesifikasi tambahan, lokasi drop, dll."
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
                  {saving ? "Menyimpan..." : "Simpan MR"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {detailMr && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Material Request Review
                </p>
                <h2 className="mt-1 text-lg font-bold text-slate-900">
                  {detailMr.mr_id}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDetailMr(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[11px] text-slate-500">Proyek</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {detailMr.project_id}
                </p>
                <p className="text-xs text-slate-500">
                  {detailMr.project_name || ""}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[11px] text-slate-500">Tanggal MR</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {detailMr.tanggal || "—"}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 sm:col-span-2">
                <p className="text-[11px] text-slate-500">Item / Material</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {detailMr.nama_item}
                </p>
                <p className="text-xs text-slate-600">
                  {formatQty(detailMr.qty)} {detailMr.satuan}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[11px] text-slate-500">Prioritas</p>
                <p className="mt-1 text-sm font-semibold">
                  {detailMr.prioritas || "NORMAL"}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[11px] text-slate-500">Status</p>
                <span
                  className={`mt-1 inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusBadge(
                    detailMr.status_baku || detailMr.status
                  )}`}
                >
                  {detailMr.status_baku || detailMr.status || "PENDING"}
                </span>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[11px] text-slate-500">Requester</p>
                <p className="mt-1 text-sm font-medium">
                  {detailMr.requester || "—"}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[11px] text-slate-500">Tanggal Dibutuhkan</p>
                <p className="mt-1 text-sm font-medium">
                  {detailMr.tgl_dibutuhkan || "—"}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 sm:col-span-2">
                <p className="text-[11px] text-slate-500">Catatan &amp; Audit Trail</p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">
                  {detailMr.catatan || "Belum ada catatan."}
                </p>
              </div>
              {detailMr.file_url && (
                <a
                  href={detailMr.file_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:underline sm:col-span-2"
                >
                  <ExternalLink className="h-4 w-4" />
                  Buka lampiran
                </a>
              )}
            </div>
            {PENDING_REVIEW_STATES.includes(
              safeStr(detailMr.status).toUpperCase()
            ) && (
              <div className="mt-5 space-y-3 border-t border-slate-200 pt-4">
                <h3 className="text-sm font-bold text-slate-900">
                  Keputusan Approval
                </h3>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    Nama Approver
                  </span>
                  <input
                    type="text"
                    value={actor}
                    onChange={(e) => setActor(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    Catatan Review / Alasan Penolakan
                  </span>
                  <textarea
                    rows={3}
                    value={reviewNote}
                    onChange={(e) => setReviewNote(e.target.value)}
                    placeholder="Tuliskan catatan keputusan..."
                    className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm"
                  />
                </label>
                {!safeStr(detailMr.tgl_dibutuhkan).trim() && (
                  <label className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                    <input
                      type="checkbox"
                      checked={allowEmptyNeedBy}
                      onChange={(e) => setAllowEmptyNeedBy(e.target.checked)}
                      className="mt-0.5 rounded border-amber-300"
                    />
                    <span>
                      <strong>Need-by Date masih kosong.</strong> Centang untuk
                      menyetujui dengan pengecualian (wajib isi alasan di kolom
                      catatan di atas).
                    </span>
                  </label>
                )}
                <div className="flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    disabled={updatingStatus}
                    onClick={() => void handleMrDecision("REJECTED")}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-rose-200 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                  >
                    <XCircle className="h-4 w-4" />
                    {updatingStatus ? "Memproses..." : "Reject"}
                  </button>
                  <button
                    type="button"
                    disabled={updatingStatus}
                    onClick={() => void handleMrDecision("APPROVED")}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {updatingStatus ? "Memproses..." : "Approve"}
                  </button>
                </div>
              </div>
            )}
            {safeStr(detailMr.status_baku || detailMr.status).toUpperCase() ===
              "APPROVED" &&
              !safeStr(detailMr.no_po).trim() && (
                <div className="mt-5 flex justify-end border-t border-slate-200 pt-4">
                  <Link
                    href={`/dashboard/purchasing/po?mr_id=${encodeURIComponent(
                      detailMr.mr_id
                    )}&project_id=${encodeURIComponent(
                      detailMr.project_id
                    )}&item=${encodeURIComponent(
                      detailMr.nama_item
                    )}&qty=${encodeURIComponent(detailMr.qty)}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    Lanjut ke Purchase Order
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              )}
          </div>
        </div>
      )}
    </section>
  );
}
