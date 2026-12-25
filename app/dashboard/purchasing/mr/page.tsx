"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  ClipboardList,
  ExternalLink,
  Plus,
  RefreshCw,
  Search,
  X,
} from "lucide-react";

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
};

type MasterItemOption = {
  kode_item?: string;
  nama_item: string;
  satuan_utama?: string;
};

function safeStr(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

function statusBadge(status: string) {
  const s = safeStr(status).toUpperCase();
  if (s === "RECEIVED" || s === "DONE" || s === "SELESAI") {
    return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
  }
  if (s === "APPROVED") {
    return "bg-sky-50 text-sky-700 ring-1 ring-sky-200";
  }
  if (s === "ORDERED" || s === "PO_ISSUED") {
    return "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200";
  }
  return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
}

export default function MaterialRequestPage() {
  const [items, setItems] = useState<MrItem[]>([]);
  const [projects, setProjects] = useState<string[]>([]);
  const [masterItems, setMasterItems] = useState<MasterItemOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [projectFilter, setProjectFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [tanggal, setTanggal] = useState(() => new Date().toISOString().slice(0, 10));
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
        fetch("/api/purchasing/items?status=Active", { cache: "no-store" }).catch(
          () => null
        ),
      ]);

      const json = await mrRes.json().catch(() => null);
      if (!mrRes.ok) {
        throw new Error(safeStr(json?.error) || `HTTP ${mrRes.status}`);
      }

      const list: MrItem[] = Array.isArray(json?.items) ? json.items : [];
      const projList: string[] = Array.isArray(json?.projects) ? json.projects : [];
      setItems(list);
      setProjects(projList);
      setProjectId((prev) => prev || projList[0] || "");

      if (itemsRes && itemsRes.ok) {
        const itemsJson = await itemsRes.json().catch(() => null);
        const rawList = Array.isArray(itemsJson?.items)
          ? itemsJson.items
          : Array.isArray(itemsJson)
          ? itemsJson
          : [];
        const options: MasterItemOption[] = rawList
          .map((row: Record<string, unknown>) => ({
            kode_item: safeStr(row?.kode_item ?? row?.kodeItem ?? "").trim(),
            nama_item: safeStr(row?.nama_item ?? row?.namaItem ?? "").trim(),
            satuan_utama: safeStr(
              row?.satuan_utama ?? row?.satuanUtama ?? row?.satuan ?? ""
            ).trim(),
          }))
          .filter((o: MasterItemOption) => Boolean(o.nama_item));
        setMasterItems(options);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat MR.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const masterSatuanMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const m of masterItems) {
      if (m.satuan_utama) {
        map.set(m.nama_item.toLowerCase(), m.satuan_utama);
      }
    }
    return map;
  }, [masterItems]);

  function handleNamaItemChange(val: string) {
    setNamaItem(val);
    const matchedSatuan = masterSatuanMap.get(val.trim().toLowerCase());
    if (matchedSatuan) {
      setSatuan(matchedSatuan);
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((m) => {
      if (projectFilter !== "ALL" && m.project_id !== projectFilter) {
        return false;
      }
      const st = safeStr(m.status).toUpperCase();
      if (statusFilter !== "ALL" && st !== statusFilter) {
        return false;
      }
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
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [items, search, projectFilter, statusFilter]);

  const stats = useMemo(() => {
    const total = items.length;
    const pending = items.filter(
      (m) =>
        !["APPROVED", "ORDERED", "PO_ISSUED", "RECEIVED", "DONE"].includes(
          safeStr(m.status).toUpperCase()
        )
    ).length;
    const approved = items.filter(
      (m) => safeStr(m.status).toUpperCase() === "APPROVED"
    ).length;
    const ordered = items.filter((m) =>
      ["ORDERED", "PO_ISSUED"].includes(safeStr(m.status).toUpperCase())
    ).length;
    return { total, pending, approved, ordered };
  }, [items]);

  async function handleSubmit(e: React.FormEvent) {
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
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Gagal menyimpan MR.");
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
            <ClipboardList className="h-6 w-6 text-indigo-600" />
            Material Request (MR)
          </h1>
          <p className="text-sm text-slate-500">
            Input permintaan material dari proyek — otomatis masuk ke antrean{" "}
            <code>Purchase Order</code>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard/purchasing/po"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Buka Antrean PO
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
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
            onClick={() => {
              setFormError(null);
              setModalOpen(true);
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            Ajukan MR
          </button>
        </div>
      </div>

      {/* KPI */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Total MR</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{stats.total}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Pending</p>
          <p className="mt-1 text-2xl font-bold text-amber-700">{stats.pending}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Approved (Siap PO)</p>
          <p className="mt-1 text-2xl font-bold text-sky-700">{stats.approved}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Sudah Terbit PO</p>
          <p className="mt-1 text-2xl font-bold text-indigo-700">{stats.ordered}</p>
        </div>
      </div>

      {/* Filter */}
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
          <option value="PENDING">PENDING</option>
          <option value="APPROVED">APPROVED</option>
          <option value="ORDERED">ORDERED</option>
          <option value="RECEIVED">RECEIVED</option>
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
          <table className="w-full min-w-[980px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">MR ID</th>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Proyek</th>
                <th className="px-4 py-3">Nama Item</th>
                <th className="px-4 py-3 text-right">Qty</th>
                <th className="px-4 py-3 text-center">Prioritas</th>
                <th className="px-4 py-3">Requester / Tgl Butuh</th>
                <th className="px-4 py-3 text-center">Status MR</th>
                <th className="px-4 py-3">No. PO / File</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={9} className="px-5 py-10 text-center text-slate-400">
                    Memuat data Material Request...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-5 py-10 text-center text-slate-400">
                    Tidak ada MR yang cocok.
                  </td>
                </tr>
              ) : (
                filtered.map((m) => (
                  <tr key={`${m.rowNumber}-${m.mr_id}`} className="hover:bg-slate-50/70">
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
                      <div className="font-medium">{m.nama_item || "—"}</div>
                      {m.catatan && (
                        <div className="text-[11px] text-slate-500">{m.catatan}</div>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-xs text-slate-700">
                      {m.qty} {m.satuan}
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
                          m.status
                        )}`}
                      >
                        {m.status || "PENDING"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-700">
                      <div className="flex items-center gap-2">
                        {m.no_po ? (
                          <Link
                            href={
                              m.project_id
                                ? `/dashboard/logistik/${encodeURIComponent(m.project_id)}`
                                : "/dashboard/logistik"
                            }
                            className="font-mono font-medium text-indigo-600 underline"
                          >
                            {m.no_po}
                          </Link>
                        ) : (
                          <span className="text-slate-400">Belum ada PO</span>
                        )}
                        {m.file_url && (
                          <a
                            href={m.file_url}
                            target="_blank"
                            rel="noreferrer"
                            title="Buka lampiran"
                            className="inline-flex items-center text-slate-500 hover:text-slate-900"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Ajukan MR */}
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
                  <input
                    type="text"
                    list="project-codes"
                    required
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    placeholder="PRJ-MWH"
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                  />
                  <datalist id="project-codes">
                    {projects.map((p) => (
                      <option key={p} value={p} />
                    ))}
                  </datalist>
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
                      {m.kode_item ? `${m.kode_item} (${m.satuan_utama || "UNIT"})` : ""}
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
                    Tgl Dibutuhkan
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
    </section>
  );
}
