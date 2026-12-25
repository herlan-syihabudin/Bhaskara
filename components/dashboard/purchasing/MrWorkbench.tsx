"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Download,
  FileSpreadsheet,
  Filter,
  Printer,
  RefreshCw,
  Search,
  X,
  XCircle,
} from "lucide-react";
import {
  exportMrToExcel,
  printMrFormalReport,
  type MrExportRow,
} from "@/lib/purchasing/mrExport";

type MrRow = MrExportRow & {
  rowNumber?: number;
  file_url?: string;
};

function statusTone(status: string) {
  const s = (status || "").toUpperCase();
  if (s === "APPROVED" || s === "DONE" || s === "RECEIVED") {
    return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
  }
  if (s === "REJECTED" || s === "CANCELLED") {
    return "bg-rose-50 text-rose-700 ring-1 ring-rose-200";
  }
  return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
}

function prioTone(prio: string) {
  const p = (prio || "").toUpperCase();
  if (p === "URGENT" || p === "HIGH" || p === "TINGGI") {
    return "bg-rose-50 text-rose-700 ring-1 ring-rose-200";
  }
  return "bg-slate-100 text-slate-700";
}

export default function MrWorkbench() {
  const router = useRouter();
  const [rows, setRows] = useState<MrRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [projectFilter, setProjectFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<MrRow | null>(null);

  const [note, setNote] = useState("");
  const [actor, setActor] = useState("Procurement Lead");
  const [submitting, setSubmitting] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 3500);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/purchasing/overview", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Gagal memuat data MR.");
      const list: MrRow[] = Array.isArray(json?.mrList) ? json.mrList : [];
      setRows(list.slice().reverse());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const projects = useMemo(() => {
    const set = new Set<string>();
    rows.forEach((r) => r.project_id && set.add(r.project_id));
    return ["ALL", ...Array.from(set).sort()];
  }, [rows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (projectFilter !== "ALL" && r.project_id !== projectFilter) return false;
      const st = (r.status || "PENDING").toUpperCase();
      if (statusFilter !== "ALL" && st !== statusFilter) return false;
      if (!q) return true;
      return (
        r.mr_id.toLowerCase().includes(q) ||
        r.nama_item.toLowerCase().includes(q) ||
        r.project_id.toLowerCase().includes(q) ||
        (r.project_name || "").toLowerCase().includes(q) ||
        (r.requester || "").toLowerCase().includes(q)
      );
    });
  }, [rows, projectFilter, statusFilter, search]);

  const kpis = useMemo(() => {
    const total = rows.length;
    const pending = rows.filter((r) =>
      ["PENDING", "SUBMITTED", "DRAFT", ""].includes((r.status || "").toUpperCase())
    ).length;
    const approved = rows.filter((r) =>
      ["APPROVED", "DONE", "RECEIVED"].includes((r.status || "").toUpperCase())
    ).length;
    const rejected = rows.filter((r) =>
      ["REJECTED", "CANCELLED"].includes((r.status || "").toUpperCase())
    ).length;
    return { total, pending, approved, rejected };
  }, [rows]);

  const handleDecision = async (action: "APPROVED" | "REJECTED") => {
    if (!selected) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/purchasing/mr/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rowNumber: selected.rowNumber,
          mr_id: selected.mr_id,
          action,
          note,
          actor,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Gagal update status MR.");

      showToast(`${selected.mr_id} ditandai ${action}.`);
      setNote("");
      setSelected((prev) =>
        prev ? { ...prev, status: action, catatan: json.catatan || prev.catatan } : null
      );
      await loadData();
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Gagal memproses approval.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConvertToPo = (row: MrRow) => {
    const params = new URLSearchParams({
      mr_id: row.mr_id,
      project_id: row.project_id,
      item: row.nama_item,
      qty: String(row.qty || 1),
    });
    router.push(`/dashboard/purchasing/po?${params.toString()}`);
  };

  const handleExportExcel = async () => {
    const res = await exportMrToExcel(filtered, `MR_${projectFilter}`);
    showToast(`Export ${res.format.toUpperCase()} (${filtered.length} baris) berhasil.`);
  };

  const handleExportPdf = () => {
    printMrFormalReport(
      filtered,
      `Filter Proyek: ${projectFilter} · Status: ${statusFilter}`
    );
  };

  return (
    <section className="space-y-6">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-lg">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-200">
            <ClipboardList className="h-3.5 w-3.5" />
            Supply Chain · Material Request Workbench
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Material Request (MR)
          </h1>
          <p className="text-sm text-slate-500">
            Review kebutuhan proyek, approval dengan audit trail, konversi ke PO, serta export Excel & cetak PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadData}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Export Excel
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / PDF
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Total MR</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">{kpis.total}</p>
        </div>
        <div className="rounded-2xl border border-amber-200/80 bg-amber-50/40 p-4 shadow-sm">
          <p className="text-xs font-semibold text-amber-800">Menunggu Approval</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-amber-900">{kpis.pending}</p>
        </div>
        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-4 shadow-sm">
          <p className="text-xs font-semibold text-emerald-800">Approved / Selesai</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-900">{kpis.approved}</p>
        </div>
        <div className="rounded-2xl border border-rose-200/80 bg-rose-50/40 p-4 shadow-sm">
          <p className="text-xs font-semibold text-rose-800">Rejected</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-rose-900">{kpis.rejected}</p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 px-2 text-xs font-medium text-slate-500">
            <Filter className="h-3.5 w-3.5" /> Proyek:
          </span>
          {projects.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setProjectFilter(p)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                projectFilter === p
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700"
          >
            <option value="ALL">Semua Status</option>
            <option value="PENDING">PENDING</option>
            <option value="APPROVED">APPROVED</option>
            <option value="REJECTED">REJECTED</option>
          </select>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari No. MR, item, requester..."
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-900 outline-none focus:border-indigo-500 focus:bg-white sm:w-60"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[920px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3">No. MR</th>
              <th className="px-4 py-3">Proyek</th>
              <th className="px-4 py-3">Item & Kebutuhan</th>
              <th className="px-4 py-3 text-right">Qty</th>
              <th className="px-4 py-3 text-center">Prioritas</th>
              <th className="px-4 py-3 text-center">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading && rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-xs text-slate-400">
                  Memuat Material Request...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-xs text-slate-400">
                  Tidak ada MR yang cocok dengan filter.
                </td>
              </tr>
            ) : (
              filtered.map((r) => (
                <tr
                  key={`${r.mr_id}-${r.rowNumber}`}
                  onClick={() => setSelected(r)}
                  className="cursor-pointer transition hover:bg-slate-50/80"
                >
                  <td className="px-4 py-3 text-xs">
                    <div className="font-mono font-semibold text-slate-900">{r.mr_id}</div>
                    <div className="text-slate-400">{r.tanggal || "—"}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <div className="font-semibold text-slate-900">
                      {r.project_name || r.project_id || "—"}
                    </div>
                    <div className="text-slate-500">{r.project_id}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <div className="font-medium text-slate-900">{r.nama_item || "—"}</div>
                    <div className="text-slate-500">Req: {r.requester || "—"}</div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs font-semibold tabular-nums text-slate-900">
                    {Number(r.qty || 0).toLocaleString("id-ID")} {r.satuan}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${prioTone(r.prioritas)}`}>
                      {r.prioritas || "NORMAL"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusTone(r.status)}`}>
                      {r.status || "PENDING"}
                    </span>
                  </td>
                  <td
                    className="px-4 py-3 text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelected(r)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Review
                      </button>
                      {(r.status || "").toUpperCase() === "APPROVED" && (
                        <button
                          type="button"
                          onClick={() => handleConvertToPo(r)}
                          className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
                        >
                          Ke PO <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Slide-over Detail & Approval Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]">
          <div className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <p className="font-mono text-xs font-bold text-indigo-600">{selected.mr_id}</p>
                <h2 className="text-base font-bold text-slate-900">Detail & Approval MR</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5 text-xs">
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3.5 ring-1 ring-slate-200/70">
                <div>
                  <span className="text-slate-400">Proyek</span>
                  <p className="mt-0.5 font-semibold text-slate-900">
                    {selected.project_name || selected.project_id}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400">Status</span>
                  <p className="mt-0.5">
                    <span className={`inline-flex rounded-full px-2 py-0.5 font-semibold ${statusTone(selected.status)}`}>
                      {selected.status}
                    </span>
                  </p>
                </div>
                <div>
                  <span className="text-slate-400">Item</span>
                  <p className="mt-0.5 font-semibold text-slate-900">{selected.nama_item}</p>
                </div>
                <div>
                  <span className="text-slate-400">Kuantitas</span>
                  <p className="mt-0.5 font-mono font-semibold text-slate-900">
                    {selected.qty} {selected.satuan}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400">Requester</span>
                  <p className="mt-0.5 font-medium text-slate-800">{selected.requester || "—"}</p>
                </div>
                <div>
                  <span className="text-slate-400">Tgl Dibutuhkan</span>
                  <p className="mt-0.5 font-medium text-slate-800">{selected.tgl_dibutuhkan || "—"}</p>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700">Audit Trail / Catatan</label>
                <div className="mt-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-600 whitespace-pre-wrap">
                  {selected.catatan || "Belum ada catatan audit."}
                </div>
              </div>

              <div className="space-y-2.5 border-t border-slate-200 pt-4">
                <label className="block font-semibold text-slate-700">Nama Approver</label>
                <input
                  value={actor}
                  onChange={(e) => setActor(e.target.value)}
                  className="h-9 w-full rounded-xl border border-slate-200 px-3 text-xs"
                />
                <label className="block font-semibold text-slate-700">Catatan Keputusan</label>
                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Contoh: Sesuai RAB, lanjut terbitkan PO."
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3.5">
              <button
                type="button"
                onClick={() => handleConvertToPo(selected)}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 hover:bg-slate-100"
              >
                <Download className="h-3.5 w-3.5 rotate-[-90deg]" />
                Convert ke PO
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleDecision("REJECTED")}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  Reject
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleDecision("APPROVED")}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Approve
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
