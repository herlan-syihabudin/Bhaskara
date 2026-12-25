"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpDown, ArrowUpRight, Search } from "lucide-react";
import type { PurchasingSummary } from "@/lib/types/purchasing";

type SortKey = "project_id" | "jumlahItem";
type FilterKey = "SEMUA" | "BERJALAN" | "DONE";

type StatusBucket = "DONE" | "HOLD_CANCEL" | "BERJALAN";

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "SEMUA", label: "SEMUA" },
  { key: "BERJALAN", label: "BERJALAN" },
  { key: "DONE", label: "DONE" },
];

function normalizeStatus(status: string | undefined) {
  return String(status || "PENDING").trim().toUpperCase();
}

function classifyBucket(status: string): StatusBucket {
  if (status === "DONE" || status === "SELESAI" || status === "CLOSED") {
    return "DONE";
  }
  if (
    status === "CANCEL" ||
    status === "CANCELLED" ||
    status === "REJECTED" ||
    status === "HOLD"
  ) {
    return "HOLD_CANCEL";
  }
  return "BERJALAN";
}

function isDoneStatus(status: string) {
  return classifyBucket(status) === "DONE";
}

function getStatusBadge(status: string) {
  const bucket = classifyBucket(status);
  if (bucket === "DONE") {
    return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
  }
  if (bucket === "HOLD_CANCEL") {
    return "bg-rose-50 text-rose-700 ring-1 ring-rose-200";
  }
  if (
    status === "PARTIAL" ||
    status === "PROCESS" ||
    status === "ON_PROGRESS" ||
    status === "ORDERED"
  ) {
    return "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200";
  }
  return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
}

export default function ProcurementTable({
  items,
}: {
  items: PurchasingSummary[];
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterKey>("SEMUA");
  const [sortKey, setSortKey] = useState<SortKey>("jumlahItem");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const counts = useMemo(() => {
    let done = 0;
    let berjalan = 0;
    items.forEach((item) => {
      const bucket = classifyBucket(normalizeStatus(item.status));
      if (bucket === "DONE") done += 1;
      else if (bucket === "BERJALAN") berjalan += 1;
    });
    return { SEMUA: items.length, BERJALAN: berjalan, DONE: done };
  }, [items]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();

    return items
      .map((item, idx) => {
        const projectId = String(item.project_id || "").trim();
        const projectName = item.project_name
          ? String(item.project_name).trim()
          : "";
        const jumlahItem = Number(item.jumlahItem) || 0;
        const status = normalizeStatus(item.status);

        return {
          key: `${projectId || "row"}-${idx}`,
          projectId,
          projectName,
          jumlahItem,
          status,
          done: isDoneStatus(status),
        };
      })
      .filter((r) => {
        const bucket = classifyBucket(r.status);
        if (filter === "DONE" && bucket !== "DONE") return false;
        if (filter === "BERJALAN" && bucket !== "BERJALAN") return false;
        if (!q) return true;
        return (
          r.projectId.toLowerCase().includes(q) ||
          r.projectName.toLowerCase().includes(q) ||
          r.status.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortKey === "project_id") {
          const cmp = a.projectId.localeCompare(b.projectId, "id");
          return sortDir === "asc" ? cmp : -cmp;
        }
        const diff = a.jumlahItem - b.jumlahItem;
        return sortDir === "asc" ? diff : -diff;
      });
  }, [items, search, filter, sortKey, sortDir]);

  const totalItemFiltered = useMemo(
    () => rows.reduce((sum, r) => sum + r.jumlahItem, 0),
    [rows]
  );

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "project_id" ? "asc" : "desc");
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Material Request per Proyek
          </h2>
          <p className="text-xs text-slate-500">
            Menampilkan {rows.length} dari {items.length} proyek tercatat
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode proyek atau status..."
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-900 outline-none transition focus:border-slate-400 focus:bg-white sm:w-56"
            />
          </div>

          <div className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
            {FILTERS.map((f) => {
              const active = filter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFilter(f.key)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    active
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {f.label} ({counts[f.key]})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-5 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort("project_id")}
                  className="inline-flex items-center gap-1 hover:text-slate-900"
                >
                  Kode Proyek
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort("jumlahItem")}
                  className="inline-flex items-center gap-1 hover:text-slate-900"
                >
                  Jumlah Item
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-center">Status MR</th>
              <th className="px-5 py-3 text-right">Aksi</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-5 py-12 text-center text-sm text-slate-400"
                >
                  {items.length === 0
                    ? "Belum ada Material Request dari proyek."
                    : "Tidak ada proyek yang sesuai filter saat ini."}
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.key} className="transition hover:bg-slate-50/80">
                  <td className="px-5 py-3.5">
                    <div className="flex flex-col">
                      <span className="font-semibold text-slate-900">
                        {r.projectName || r.projectId || "—"}
                      </span>
                      {r.projectName && (
                        <span className="text-xs text-slate-500">
                          {r.projectId}
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-4 py-3.5 text-right font-medium text-slate-800 tabular-nums">
                    {new Intl.NumberFormat("id-ID").format(r.jumlahItem)} item
                  </td>

                  <td className="px-4 py-3.5 text-center">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadge(
                        r.status
                      )}`}
                    >
                      {r.status}
                    </span>
                  </td>

                  <td className="px-5 py-3.5 text-right">
                    {r.projectId ? (
                      <Link
                        href={`/dashboard/purchasing/${encodeURIComponent(
                          r.projectId
                        )}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
                      >
                        Detail
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>

          {rows.length > 0 && (
            <tfoot>
              <tr className="border-t border-slate-200 bg-slate-50 text-xs font-bold text-slate-900">
                <td className="px-5 py-3">
                  Total ({rows.length} Proyek Terfilter)
                </td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {new Intl.NumberFormat("id-ID").format(totalItemFiltered)} item
                </td>
                <td colSpan={2} />
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
