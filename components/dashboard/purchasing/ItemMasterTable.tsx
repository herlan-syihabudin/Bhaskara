"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Loader2,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { ITEM_CATEGORIES, ITEM_STATUSES } from "@/lib/purchasing/itemMasterRules";

export type ItemMasterRow = {
  rowNumber: number;
  kodeItem: string;
  namaItem: string;
  jenisItem: string;
  kategori: string;
  spesifikasi: string;
  brand: string;
  satuanUtama: string;
  satuanPembelian: string;
  hargaExcludePpn: number;
  ppnRp: number;
  hargaIncludePpn: number;
  perlakuanHarga: string;
  catatanHarga: string;
  costCodeDefault: string;
  coaMapping: string;
  validasiFinance: string;
  statusItem: string;
  createdAt: string;
  isPoReady?: boolean;
};

function formatRp(val: number) {
  if (!Number.isFinite(val) || val <= 0) return "—";
  return `Rp${Math.round(val).toLocaleString("id-ID")}`;
}

function statusBadge(status: string) {
  if (status === "Active") {
    return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
  }
  if (status === "Inactive") {
    return "bg-slate-100 text-slate-600 ring-1 ring-slate-200";
  }
  if (status === "Rejected") {
    return "bg-rose-50 text-rose-700 ring-1 ring-rose-200";
  }
  return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
}

function financeBadge(val: string) {
  if (val === "APPROVED") {
    return "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200";
  }
  if (val === "REJECTED") {
    return "bg-rose-50 text-rose-700 ring-1 ring-rose-200";
  }
  if (val === "REVISION_REQUIRED") {
    return "bg-orange-50 text-orange-800 ring-1 ring-orange-200";
  }
  return "bg-slate-100 text-slate-600 ring-1 ring-slate-200";
}

export function ItemMasterTable({ refreshKey = 0 }: { refreshKey?: number }) {
  const [items, setItems] = useState<ItemMasterRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyCode, setBusyCode] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const [q, setQ] = useState("");
  const [kategori, setKategori] = useState("");
  const [status, setStatus] = useState("");

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (kategori) params.set("kategori", kategori);
      if (status) params.set("status", status);

      const res = await fetch(`/api/purchasing/items?${params.toString()}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Gagal memuat daftar Item Master");
      }
      setItems(Array.isArray(json.items) ? json.items : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data");
    } finally {
      setLoading(false);
    }
  }, [q, kategori, status]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems, refreshKey]);

  async function handlePatch(
    kodeItem: string,
    payload: {
      validasiFinance?: "APPROVED" | "REJECTED" | "REVISION_REQUIRED";
      statusItem?: "Active" | "Inactive" | "Pending Review";
    }
  ) {
    setBusyCode(kodeItem);
    setActionMsg(null);
    try {
      const res = await fetch("/api/purchasing/items", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kodeItem, ...payload }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Gagal mengupdate item");
      }
      setActionMsg({
        type: "ok",
        text: `Update berhasil: ${kodeItem} → ${json.validasiFinance} / ${json.statusItem}`,
      });
      await fetchItems();
    } catch (err) {
      setActionMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal mengupdate item",
      });
    } finally {
      setBusyCode(null);
    }
  }

  const summary = useMemo(() => {
    const active = items.filter((i) => i.statusItem === "Active").length;
    const pending = items.filter((i) => i.statusItem === "Pending Review").length;
    const poReady = items.filter(
      (i) => i.statusItem === "Active" && i.validasiFinance === "APPROVED"
    ).length;
    return { total: items.length, active, pending, poReady };
  }, [items]);

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Daftar Master Item
          </h2>
          <p className="text-xs text-slate-500">
            Total {summary.total} item · {summary.poReady} PO Ready ·{" "}
            {summary.active} Active · {summary.pending} Pending Review
          </p>
        </div>

        <button
          type="button"
          onClick={fetchItems}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Filter Bar */}
      <div className="grid gap-2 sm:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari kode, nama item, brand, COA..."
            className="w-full rounded-lg border border-slate-200 py-2 pl-8 pr-3 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
          />
        </div>
        <select
          value={kategori}
          onChange={(e) => setKategori(e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
        >
          <option value="">Semua Kategori</option>
          {ITEM_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
        >
          <option value="">Semua Status</option>
          {ITEM_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {actionMsg && (
        <div
          className={`rounded-lg border px-3 py-2 text-xs ${
            actionMsg.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {actionMsg.text}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {error}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[960px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
              <th className="px-3 py-2.5">Kode</th>
              <th className="px-3 py-2.5">Nama &amp; Spesifikasi</th>
              <th className="px-3 py-2.5">Kategori</th>
              <th className="px-3 py-2.5">Satuan</th>
              <th className="px-3 py-2.5 text-right">DPP / Incl PPN</th>
              <th className="px-3 py-2.5">COA</th>
              <th className="px-3 py-2.5 text-center">Finance</th>
              <th className="px-3 py-2.5 text-center">Status</th>
              <th className="px-3 py-2.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-slate-400">
                  <Loader2 className="mx-auto h-4 w-4 animate-spin" />
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-slate-400">
                  Belum ada item di MASTER_ITEM sesuai filter.
                </td>
              </tr>
            ) : (
              items.map((item) => {
                const isBusy = busyCode === item.kodeItem;
                const canActivate = item.validasiFinance === "APPROVED";
                const isPoReady =
                  item.statusItem === "Active" && canActivate;

                return (
                  <tr key={item.kodeItem} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-3 py-2.5 font-mono font-semibold text-slate-900">
                      {item.kodeItem}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium text-slate-900">
                          {item.namaItem}
                        </span>
                        {isPoReady && (
                          <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                            PO Ready
                          </span>
                        )}
                      </div>
                      <div className="line-clamp-1 text-[11px] text-slate-500">
                        {item.brand ? `${item.brand} · ` : ""}
                        {item.spesifikasi}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-slate-700">
                      {item.kategori}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-slate-600">
                      <div>{item.satuanUtama}</div>
                      {item.satuanPembelian &&
                        item.satuanPembelian !== item.satuanUtama && (
                          <div className="text-[10px] text-slate-400">
                            Beli: {item.satuanPembelian}
                          </div>
                        )}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-right tabular-nums">
                      <div className="font-medium text-slate-900">
                        {formatRp(item.hargaExcludePpn)}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {formatRp(item.hargaIncludePpn)}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[11px] text-slate-700">
                      {item.coaMapping || "—"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-center">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${financeBadge(
                          item.validasiFinance
                        )}`}
                      >
                        {item.validasiFinance}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-center">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusBadge(
                          item.statusItem
                        )}`}
                      >
                        {item.statusItem}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {item.validasiFinance !== "APPROVED" && (
                          <>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                handlePatch(item.kodeItem, {
                                  validasiFinance: "APPROVED",
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2 py-1 text-[11px] font-medium text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
                            >
                              <ShieldCheck className="h-3 w-3" />
                              Approve Fin
                            </button>
                            {item.validasiFinance !== "REJECTED" && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handlePatch(item.kodeItem, {
                                    validasiFinance: "REJECTED",
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                              >
                                <ShieldAlert className="h-3 w-3" />
                                Reject
                              </button>
                            )}
                          </>
                        )}
                        {canActivate && item.statusItem !== "Active" && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handlePatch(item.kodeItem, { statusItem: "Active" })
                            }
                            className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-1 text-[11px] font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            Aktifkan
                          </button>
                        )}
                        {item.statusItem === "Active" && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handlePatch(item.kodeItem, {
                                statusItem: "Inactive",
                              })
                            }
                            className="rounded-md border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                          >
                            Nonaktifkan
                          </button>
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
  );
}
