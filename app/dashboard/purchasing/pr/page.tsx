"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Plus,
  RefreshCw,
  Search,
  X,
  XCircle,
} from "lucide-react";

type EligibleMr = {
  rowNumber: number;
  mr_id: string;
  tanggal: string;
  project_id: string;
  nama_item: string;
  qty: string;
  satuan: string;
  prioritas: string;
  status: string;
  requester: string;
  catatan: string;
};

type PrRow = {
  rowNumber: number;
  pr_id: string;
  tanggal: string;
  project_id: string;
  mr_ids: string;
  item_count: string;
  prioritas: string;
  status: string;
  requested_by: string;
  approved_by: string;
  approved_at: string;
  catatan: string;
};

type PrStatusFilter =
  | "ALL"
  | "DRAFT"
  | "SUBMITTED"
  | "APPROVED"
  | "REJECTED"
  | "PO_ISSUED";

function safeStr(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

function statusBadgeClass(status: string): string {
  const s = status.trim().toUpperCase();
  if (s === "APPROVED" || s === "PO_ISSUED") {
    return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
  }
  if (s === "SUBMITTED") {
    return "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200";
  }
  if (s === "REJECTED") {
    return "bg-rose-50 text-rose-700 ring-1 ring-rose-200";
  }
  return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
}

function priorityBadgeClass(prioritas: string): string {
  const p = prioritas.trim().toUpperCase();
  if (p === "URGENT") {
    return "bg-rose-50 text-rose-700 ring-1 ring-rose-200";
  }
  if (p === "LOW") {
    return "bg-slate-100 text-slate-600";
  }
  return "bg-sky-50 text-sky-700 ring-1 ring-sky-200";
}

export default function PurchaseRequisitionPage() {
  const [prs, setPrs] = useState<PrRow[]>([]);
  const [eligibleMr, setEligibleMr] = useState<EligibleMr[]>([]);
  const [prTabMissing, setPrTabMissing] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<PrStatusFilter>("ALL");

  // Multi-select MR untuk konversi ke PR
  const [selectedMrIds, setSelectedMrIds] = useState<string[]>([]);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [projectIdInput, setProjectIdInput] = useState("");
  const [requestedBy, setRequestedBy] = useState("Purchasing");
  const [prioritas, setPrioritas] = useState<"LOW" | "NORMAL" | "URGENT">(
    "NORMAL"
  );
  const [catatan, setCatatan] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Aksi PATCH (Approve / Reject)
  const [actionTarget, setActionTarget] = useState<{
    pr_id: string;
    nextStatus: "APPROVED" | "REJECTED";
  } | null>(null);
  const [approvedByInput, setApprovedByInput] = useState("");
  const [actionNote, setActionNote] = useState("");
  const [patching, setPatching] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/purchasing/pr", { cache: "no-store" });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(safeStr(json?.error) || `HTTP ${res.status}`);
      }
      setPrs(Array.isArray(json?.prs) ? json.prs : []);
      setEligibleMr(Array.isArray(json?.eligibleMr) ? json.eligibleMr : []);
      setPrTabMissing(Boolean(json?.prTabMissing));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data PR.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredPrs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return prs.filter((p) => {
      if (
        statusFilter !== "ALL" &&
        p.status.trim().toUpperCase() !== statusFilter
      ) {
        return false;
      }
      if (!q) return true;
      return [p.pr_id, p.project_id, p.mr_ids, p.requested_by, p.approved_by]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [prs, search, statusFilter]);

  const counts = useMemo(() => {
    return {
      eligibleMr: eligibleMr.length,
      submitted: prs.filter((p) => p.status.toUpperCase() === "SUBMITTED")
        .length,
      approved: prs.filter((p) => p.status.toUpperCase() === "APPROVED").length,
      total: prs.length,
    };
  }, [eligibleMr, prs]);

  function toggleMr(mrId: string) {
    setSelectedMrIds((prev) =>
      prev.includes(mrId) ? prev.filter((id) => id !== mrId) : [...prev, mrId]
    );
  }

  function openCreatePrModal() {
    if (selectedMrIds.length === 0) return;
    const firstMr = eligibleMr.find((m) => m.mr_id === selectedMrIds[0]);
    setProjectIdInput(firstMr?.project_id || "");
    setPrioritas(
      firstMr?.prioritas?.toUpperCase() === "URGENT"
        ? "URGENT"
        : firstMr?.prioritas?.toUpperCase() === "LOW"
        ? "LOW"
        : "NORMAL"
    );
    setCatatan("");
    setFeedback(null);
    setCreateModalOpen(true);
  }

  async function handleCreatePr(e: React.FormEvent) {
    e.preventDefault();
    if (selectedMrIds.length === 0 || !projectIdInput.trim()) return;

    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/purchasing/pr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mr_ids: selectedMrIds,
          project_id: projectIdInput.trim(),
          requested_by: requestedBy.trim() || "Purchasing",
          prioritas,
          catatan: catatan.trim(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(safeStr(json?.error) || "Gagal membuat PR.");
      }

      setCreateModalOpen(false);
      setSelectedMrIds([]);
      setFeedback({
        type: "success",
        text: `Berhasil membuat ${json.pr_id} (${json.linked_mr?.length || 0} MR ditautkan).`,
      });
      await loadData();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal membuat PR.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handlePatchPr(e: React.FormEvent) {
    e.preventDefault();
    if (!actionTarget) return;

    if (
      actionTarget.nextStatus === "APPROVED" &&
      !approvedByInput.trim()
    ) {
      setFeedback({
        type: "error",
        text: "Nama approver (approved_by) wajib diisi saat menyetujui PR.",
      });
      return;
    }

    setPatching(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/purchasing/pr", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pr_id: actionTarget.pr_id,
          status: actionTarget.nextStatus,
          approved_by: approvedByInput.trim(),
          catatan: actionNote.trim() || undefined,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(safeStr(json?.error) || "Gagal mengupdate status PR.");
      }

      setActionTarget(null);
      setApprovedByInput("");
      setActionNote("");
      setFeedback({
        type: "success",
        text: `Status ${json.pr_id} diubah menjadi ${json.status}.`,
      });
      await loadData();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal update PR.",
      });
    } finally {
      setPatching(false);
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
            Kembali ke Procurement Dashboard
          </Link>
          <h1 className="mt-2 flex items-center gap-2 text-2xl font-bold text-slate-900">
            <ClipboardList className="h-6 w-6 text-indigo-600" />
            Purchase Requisition (PR)
          </h1>
          <p className="text-sm text-slate-500">
            Konversi <code>MATERIAL_REQUESTS</code> menjadi PR dan kelola
            approval sebelum terbit PO.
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
            disabled={selectedMrIds.length === 0 || prTabMissing}
            onClick={openCreatePrModal}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
            Buat PR ({selectedMrIds.length})
          </button>
        </div>
      </div>

      {/* Warning tab PR belum ada */}
      {prTabMissing && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="font-semibold">
              Tab <code>PURCHASE_REQUISITIONS</code> belum ada di Google Sheets
            </p>
            <p className="mt-0.5 text-xs text-amber-800">
              Buat tab baru bernama <code>PURCHASE_REQUISITIONS</code> dengan
              header A1:K1:{" "}
              <code>
                pr_id | tanggal | project_id | mr_ids | item_count | prioritas |
                status | requested_by | approved_by | approved_at | catatan
              </code>
            </p>
          </div>
        </div>
      )}

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {/* KPI */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            MR Siap Konversi PR
          </p>
          <p className="mt-1 text-2xl font-bold text-amber-700">
            {counts.eligibleMr}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            PR Menunggu Approval
          </p>
          <p className="mt-1 text-2xl font-bold text-indigo-700">
            {counts.submitted}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">PR Approved</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">
            {counts.approved}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Total PR</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {counts.total}
          </p>
        </div>
      </div>

      {/* Antrean MR siap jadi PR */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Antrean MR Siap Dijadikan PR ({eligibleMr.length})
          </h2>
          {selectedMrIds.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedMrIds([])}
              className="text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              Bersihkan pilihan ({selectedMrIds.length})
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="w-10 px-4 py-2.5 text-center">Pilih</th>
                <th className="px-4 py-2.5">MR ID</th>
                <th className="px-4 py-2.5">Proyek</th>
                <th className="px-4 py-2.5">Item</th>
                <th className="px-4 py-2.5 text-right">Qty</th>
                <th className="px-4 py-2.5">Prioritas</th>
                <th className="px-4 py-2.5">Status MR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-slate-400"
                  >
                    Memuat antrean MR...
                  </td>
                </tr>
              ) : eligibleMr.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-slate-400"
                  >
                    Tidak ada MR yang menunggu dibuatkan PR.
                  </td>
                </tr>
              ) : (
                eligibleMr.map((m) => {
                  const checked = selectedMrIds.includes(m.mr_id);
                  return (
                    <tr
                      key={m.rowNumber}
                      className={
                        checked ? "bg-indigo-50/50" : "hover:bg-slate-50/70"
                      }
                    >
                      <td className="px-4 py-2.5 text-center">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleMr(m.mr_id)}
                          className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                        />
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 font-mono text-xs font-semibold text-slate-900">
                        {m.mr_id}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-xs font-medium text-slate-700">
                        {m.project_id}
                      </td>
                      <td className="px-4 py-2.5 text-slate-800">
                        <div>{m.nama_item || "—"}</div>
                        {m.requester && (
                          <div className="text-[11px] text-slate-500">
                            Req: {m.requester}
                          </div>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-right tabular-nums text-xs text-slate-700">
                        {m.qty} {m.satuan}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${priorityBadgeClass(
                            m.prioritas
                          )}`}
                        >
                          {m.prioritas}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-xs font-medium text-amber-700">
                        {m.status}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Daftar PR */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Daftar Purchase Requisition
            </h2>
            <p className="text-xs text-slate-500">
              Sumber: tab <code>PURCHASE_REQUISITIONS</code>
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari PR, proyek, MR..."
                className="h-9 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-sm sm:w-56"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as PrStatusFilter)
              }
              className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium"
            >
              <option value="ALL">Semua Status</option>
              <option value="SUBMITTED">SUBMITTED</option>
              <option value="APPROVED">APPROVED</option>
              <option value="REJECTED">REJECTED</option>
              <option value="PO_ISSUED">PO_ISSUED</option>
              <option value="DRAFT">DRAFT</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">PR ID</th>
                <th className="px-4 py-3">Proyek</th>
                <th className="px-4 py-3">MR Terkait</th>
                <th className="px-4 py-3">Prioritas</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Approver</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPrs.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-slate-400"
                  >
                    Belum ada data PR yang sesuai filter.
                  </td>
                </tr>
              ) : (
                filteredPrs.map((p) => {
                  const st = p.status.trim().toUpperCase();
                  return (
                    <tr key={p.pr_id} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="font-mono text-xs font-semibold text-slate-900">
                          {p.pr_id}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {p.tanggal || "—"}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs font-medium text-slate-700">
                        {p.project_id}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700">
                        <div className="font-mono">{p.mr_ids}</div>
                        <div className="text-[11px] text-slate-500">
                          {p.item_count} MR · Req: {p.requested_by || "—"}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${priorityBadgeClass(
                            p.prioritas
                          )}`}
                        >
                          {p.prioritas}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusBadgeClass(
                            st
                          )}`}
                        >
                          {st}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {p.approved_by || "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        {st === "SUBMITTED" || st === "DRAFT" ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setActionTarget({
                                  pr_id: p.pr_id,
                                  nextStatus: "APPROVED",
                                });
                                setApprovedByInput("");
                                setActionNote("");
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setActionTarget({
                                  pr_id: p.pr_id,
                                  nextStatus: "REJECTED",
                                });
                                setApprovedByInput("");
                                setActionNote("");
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Reject
                            </button>
                          </div>
                        ) : st === "APPROVED" ? (
                          <Link
                            href="/dashboard/purchasing/po"
                            className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                          >
                            Lanjut ke PO
                          </Link>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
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

      {/* Modal Buat PR */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-lg font-bold text-slate-900">
                Konversi MR ke PR
              </h2>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePr} className="mt-4 space-y-4 text-sm">
              <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                <p className="font-semibold text-slate-900">
                  MR Dipilih ({selectedMrIds.length}):
                </p>
                <p className="mt-1 font-mono text-slate-600">
                  {selectedMrIds.join(", ")}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    Kode Proyek *
                  </span>
                  <input
                    required
                    value={projectIdInput}
                    onChange={(e) => setProjectIdInput(e.target.value)}
                    placeholder="mis. PRJ-VCI-MR"
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    Prioritas
                  </span>
                  <select
                    value={prioritas}
                    onChange={(e) =>
                      setPrioritas(
                        e.target.value as "LOW" | "NORMAL" | "URGENT"
                      )
                    }
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3"
                  >
                    <option value="LOW">LOW</option>
                    <option value="NORMAL">NORMAL</option>
                    <option value="URGENT">URGENT</option>
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-medium text-slate-600">
                  Diajukan Oleh
                </span>
                <input
                  value={requestedBy}
                  onChange={(e) => setRequestedBy(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-slate-600">
                  Catatan
                </span>
                <textarea
                  rows={2}
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  placeholder="Opsional..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </label>

              <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="h-9 rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-9 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  {submitting ? "Membuat PR..." : "Submit PR"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Approve / Reject */}
      {actionTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-lg font-bold text-slate-900">
                {actionTarget.nextStatus === "APPROVED"
                  ? "Approve PR"
                  : "Reject PR"}{" "}
                · {actionTarget.pr_id}
              </h2>
              <button
                type="button"
                onClick={() => setActionTarget(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handlePatchPr} className="mt-4 space-y-4 text-sm">
              <label className="block">
                <span className="text-xs font-medium text-slate-600">
                  Nama Approver{" "}
                  {actionTarget.nextStatus === "APPROVED" ? "*" : "(Opsional)"}
                </span>
                <input
                  required={actionTarget.nextStatus === "APPROVED"}
                  value={approvedByInput}
                  onChange={(e) => setApprovedByInput(e.target.value)}
                  placeholder="mis. Direktur / Manager"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-slate-600">
                  Catatan Approval
                </span>
                <textarea
                  rows={2}
                  value={actionNote}
                  onChange={(e) => setActionNote(e.target.value)}
                  placeholder="Opsional..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </label>

              <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setActionTarget(null)}
                  className="h-9 rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={patching}
                  className={`h-9 rounded-xl px-4 text-xs font-semibold text-white disabled:opacity-50 ${
                    actionTarget.nextStatus === "APPROVED"
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "bg-rose-600 hover:bg-rose-700"
                  }`}
                >
                  {patching
                    ? "Menyimpan..."
                    : actionTarget.nextStatus === "APPROVED"
                    ? "Konfirmasi Approve"
                    : "Konfirmasi Reject"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
