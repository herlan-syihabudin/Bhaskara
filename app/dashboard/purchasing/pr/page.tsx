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

type ItemOverride = {
  kode_item: string;
  estimasi_harga_ref: string;
};

function safeStr(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

function statusBadgeClass(status: string): string {
  const s = status.trim().toUpperCase();
  if (s === "APPROVED" || s === "VERIFIED" || s === "PO_ISSUED") {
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
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Form / Modal Buat PR
  const [selectedMrIds, setSelectedMrIds] = useState<string[]>([]);
  const [overrides, setOverrides] = useState<Record<string, ItemOverride>>({});
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [projectIdInput, setProjectIdInput] = useState("");
  const [manualMrId, setManualMrId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Modal Approve / Reject
  const [actionTarget, setActionTarget] = useState<{
    pr_id: string;
    nextStatus: "APPROVED" | "REJECTED";
  } | null>(null);
  const [verifiedByInput, setVerifiedByInput] = useState("");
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
      if (statusFilter !== "ALL" && p.status.toUpperCase() !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return [p.pr_id, p.project_id, p.mr_ids, p.approved_by]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [prs, search, statusFilter]);

  function toggleMr(mrId: string) {
    setSelectedMrIds((prev) =>
      prev.includes(mrId) ? prev.filter((id) => id !== mrId) : [...prev, mrId]
    );
  }

  function openCreatePrModal(forceManual = false) {
    const ids = forceManual ? [] : selectedMrIds;
    const firstMr = eligibleMr.find((m) => m.mr_id === ids[0]);
    setProjectIdInput(firstMr?.project_id || eligibleMr[0]?.project_id || "");
    setManualMrId("");
    setFeedback(null);
    setCreateModalOpen(true);
  }

  function setOverrideField(
    mrId: string,
    field: keyof ItemOverride,
    value: string
  ) {
    setOverrides((prev) => ({
      ...prev,
      [mrId]: {
        kode_item: prev[mrId]?.kode_item ?? "",
        estimasi_harga_ref: prev[mrId]?.estimasi_harga_ref ?? "",
        [field]: value,
      },
    }));
  }

  async function handleCreatePr(e: React.FormEvent) {
    e.preventDefault();
    const mrIdsToSend =
      selectedMrIds.length > 0
        ? selectedMrIds
        : manualMrId.trim()
        ? [manualMrId.trim()]
        : [];

    if (mrIdsToSend.length === 0 || !projectIdInput.trim()) {
      setFeedback({
        type: "error",
        text: "Pilih minimal 1 MR atau isi MR ID manual + Kode Proyek.",
      });
      return;
    }

    const itemOverridesPayload: Record<
      string,
      { kode_item?: string; estimasi_harga_ref?: number }
    > = {};
    for (const id of mrIdsToSend) {
      const ov = overrides[id];
      if (ov) {
        const harga = Number(String(ov.estimasi_harga_ref).replace(/[^0-9.]/g, ""));
        itemOverridesPayload[id] = {
          ...(ov.kode_item.trim() ? { kode_item: ov.kode_item.trim() } : {}),
          ...(ov.estimasi_harga_ref.trim() && Number.isFinite(harga)
            ? { estimasi_harga_ref: harga }
            : {}),
        };
      }
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/purchasing/pr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mr_ids: mrIdsToSend,
          project_id: projectIdInput.trim(),
          item_overrides: itemOverridesPayload,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(safeStr(json?.error) || "Gagal membuat PR.");
      }

      setCreateModalOpen(false);
      setSelectedMrIds([]);
      setManualMrId("");
      setFeedback({
        type: "success",
        text: `Berhasil membuat ${json.pr_id} (${json.inserted_rows ?? mrIdsToSend.length} baris masuk PR_REGISTER).`,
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
    if (actionTarget.nextStatus === "APPROVED" && !verifiedByInput.trim()) {
      setFeedback({
        type: "error",
        text: "Verified By wajib diisi saat menyetujui PR.",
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
          verified_by: verifiedByInput.trim(),
          approved_by: verifiedByInput.trim(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(safeStr(json?.error) || "Gagal mengupdate status PR.");
      }

      setActionTarget(null);
      setVerifiedByInput("");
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

  const activeModalMrIds =
    selectedMrIds.length > 0
      ? selectedMrIds
      : manualMrId.trim()
      ? [manualMrId.trim()]
      : [];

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
            Konversi <code>MATERIAL_REQUESTS</code> menjadi{" "}
            <code>PR_REGISTER</code> (per item).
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
            onClick={() => openCreatePrModal(false)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            {selectedMrIds.length > 0
              ? `Buat PR (${selectedMrIds.length})`
              : "Form Buat PR"}
          </button>
        </div>
      </div>

      {prTabMissing && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="font-semibold">
              Tab <code>PR_REGISTER</code> belum terbaca di Google Sheets
            </p>
            <p className="mt-0.5 text-xs text-amber-800">
              Pastikan tab <code>PR_REGISTER</code> ada di spreadsheet (header{" "}
              <code>A1:K1</code>) dan sudah di-share ke Service Account.
            </p>
          </div>
        </div>
      )}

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

      {/* Antrean MR */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Antrean MR Siap Dijadikan PR ({eligibleMr.length})
          </h2>
          {selectedMrIds.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedMrIds([])}
              className="text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              Reset pilihan ({selectedMrIds.length})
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
                <th className="px-4 py-2.5">Status MR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                    Memuat antrean MR...
                  </td>
                </tr>
              ) : eligibleMr.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                    Tidak ada MR eligible. Klik <strong>Form Buat PR</strong> untuk
                    input MR ID manual.
                  </td>
                </tr>
              ) : (
                eligibleMr.map((m) => {
                  const checked = selectedMrIds.includes(m.mr_id);
                  return (
                    <tr
                      key={m.rowNumber}
                      className={checked ? "bg-indigo-50/50" : "hover:bg-slate-50/70"}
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
                        {m.nama_item || "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-right tabular-nums text-xs text-slate-700">
                        {m.qty} {m.satuan}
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
              Sumber: tab <code>PR_REGISTER</code>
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
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium"
            >
              <option value="ALL">Semua Status</option>
              <option value="SUBMITTED">SUBMITTED</option>
              <option value="VERIFIED">VERIFIED</option>
              <option value="APPROVED">APPROVED</option>
              <option value="REJECTED">REJECTED</option>
              <option value="PO_ISSUED">PO_ISSUED</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">PR ID</th>
                <th className="px-4 py-3">Proyek</th>
                <th className="px-4 py-3">MR Terkait</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Verified By</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPrs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                    Belum ada data PR.
                  </td>
                </tr>
              ) : (
                filteredPrs.map((p) => {
                  const st = p.status.trim().toUpperCase();
                  return (
                    <tr key={p.pr_id} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold text-slate-900">
                        {p.pr_id}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs font-medium text-slate-700">
                        {p.project_id}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700">
                        <div className="font-mono">{p.mr_ids}</div>
                        <div className="text-[11px] text-slate-500">
                          {p.item_count} item
                        </div>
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
                                setVerifiedByInput("");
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
                                setVerifiedByInput("");
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Reject
                            </button>
                          </div>
                        ) : st === "APPROVED" || st === "VERIFIED" ? (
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

      {/* Modal Form Buat PR */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-lg font-bold text-slate-900">
                Form Buat PR (<code>PR_REGISTER</code>)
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

              {selectedMrIds.length === 0 && (
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    MR ID (jika belum centang dari tabel) *
                  </span>
                  <input
                    value={manualMrId}
                    onChange={(e) => setManualMrId(e.target.value)}
                    placeholder="mis. MR-260504-001"
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 font-mono"
                  />
                </label>
              )}

              {activeModalMrIds.length > 0 && (
                <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-xs font-semibold text-slate-900">
                    Detail Item ({activeModalMrIds.length}) — Opsional Kode &amp;
                    Estimasi Harga Ref
                  </p>
                  {activeModalMrIds.map((id) => (
                    <div
                      key={id}
                      className="grid gap-2 rounded-lg bg-white p-2.5 sm:grid-cols-3"
                    >
                      <div className="flex items-center font-mono text-xs font-semibold text-slate-800">
                        {id}
                      </div>
                      <input
                        value={overrides[id]?.kode_item ?? ""}
                        onChange={(e) =>
                          setOverrideField(id, "kode_item", e.target.value)
                        }
                        placeholder="Kode Item (opsional)"
                        className="h-9 rounded-lg border border-slate-200 px-2.5 text-xs"
                      />
                      <input
                        type="number"
                        min={0}
                        value={overrides[id]?.estimasi_harga_ref ?? ""}
                        onChange={(e) =>
                          setOverrideField(
                            id,
                            "estimasi_harga_ref",
                            e.target.value
                          )
                        }
                        placeholder="Est. Harga Ref (Rp)"
                        className="h-9 rounded-lg border border-slate-200 px-2.5 text-xs"
                      />
                    </div>
                  ))}
                </div>
              )}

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
                  {submitting ? "Menyimpan..." : "Simpan ke PR_REGISTER"}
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
                  Verified By *
                </span>
                <input
                  required={actionTarget.nextStatus === "APPROVED"}
                  value={verifiedByInput}
                  onChange={(e) => setVerifiedByInput(e.target.value)}
                  placeholder="mis. Direktur / Manager"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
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
                  {patching ? "Menyimpan..." : "Konfirmasi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
