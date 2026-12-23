"use client";

import { useMemo, useState } from "react";
import { ArrowUpDown, Search } from "lucide-react";
import type { ProjectSummary } from "@/types/dashboard";

type SortKey = "nilaiKontrak" | "biayaReal" | "sisaBudget" | "serapan";

const STATUS_FILTERS = ["SEMUA", "AMAN", "WARNING", "BAHAYA"] as const;

function formatIDR(val: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(val);
}

function getProjectName(p: ProjectSummary, idx: number) {
  return p.namaProyek || p.name || p.kodeProyek || `Proyek #${idx + 1}`;
}

function getStatusBadge(status: string) {
  const s = status.toUpperCase();
  if (s === "BAHAYA") {
    return "bg-rose-50 text-rose-700 ring-1 ring-rose-200";
  }
  if (s === "WARNING") {
    return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
  }
  return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
}

function getBarColor(serapan: number) {
  if (serapan > 95) return "bg-rose-500";
  if (serapan >= 75) return "bg-amber-500";
  return "bg-emerald-500";
}

export default function ProjectTable({
  projects,
}: {
  projects: ProjectSummary[];
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<(typeof STATUS_FILTERS)[number]>("SEMUA");
  const [sortKey, setSortKey] = useState<SortKey>("nilaiKontrak");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const statusCounts = useMemo(() => {
    const counts = { SEMUA: projects.length, AMAN: 0, WARNING: 0, BAHAYA: 0 };
    projects.forEach((p) => {
      const s = String(p.statusBudget || "AMAN").toUpperCase();
      if (s === "BAHAYA") counts.BAHAYA += 1;
      else if (s === "WARNING") counts.WARNING += 1;
      else counts.AMAN += 1;
    });
    return counts;
  }, [projects]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();

    return projects
      .map((p, idx) => {
        const nilaiKontrak = Number(p.nilaiKontrak) || 0;
        const biayaReal = Number(p.biayaReal) || 0;
        const sisaBudget = Number(p.sisaBudget) || 0;
        const serapan =
          nilaiKontrak > 0 ? (biayaReal / nilaiKontrak) * 100 : 0;

        return {
          raw: p,
          key: String(p.id ?? p.kodeProyek ?? idx),
          nama: getProjectName(p, idx),
          kode: p.kodeProyek || "",
          klien: p.klien || p.client || "—",
          nilaiKontrak,
          biayaReal,
          sisaBudget,
          serapan,
          status: String(p.statusBudget || "AMAN").toUpperCase(),
        };
      })
      .filter((r) => {
        if (statusFilter !== "SEMUA" && r.status !== statusFilter) return false;
        if (!q) return true;
        return (
          r.nama.toLowerCase().includes(q) ||
          r.kode.toLowerCase().includes(q) ||
          r.klien.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const diff = a[sortKey] - b[sortKey];
        return sortDir === "asc" ? diff : -diff;
      });
  }, [projects, search, statusFilter, sortKey, sortDir]);

  const totals = useMemo(() => {
    return rows.reduce(
      (acc, r) => ({
        kontrak: acc.kontrak + r.nilaiKontrak,
        biaya: acc.biaya + r.biayaReal,
        sisa: acc.sisa + r.sisaBudget,
      }),
      { kontrak: 0, biaya: 0, sisa: 0 }
    );
  }, [rows]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Monitoring Budget Proyek
          </h2>
          <p className="text-xs text-slate-500">
            Menampilkan {rows.length} dari {projects.length} proyek aktif
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari proyek atau klien..."
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-900 outline-none transition focus:border-slate-400 focus:bg-white sm:w-56"
            />
          </div>

          <div className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
            {STATUS_FILTERS.map((st) => {
              const active = statusFilter === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    active
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {st} ({statusCounts[st]})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-5 py-3">Proyek</th>
              <th className="px-4 py-3 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort("nilaiKontrak")}
                  className="inline-flex items-center gap-1 hover:text-slate-900"
                >
                  Nilai Kontrak
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort("biayaReal")}
                  className="inline-flex items-center gap-1 hover:text-slate-900"
                >
                  Biaya Realisasi
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort("sisaBudget")}
                  className="inline-flex items-center gap-1 hover:text-slate-900"
                >
                  Sisa Budget
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="w-44 px-4 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort("serapan")}
                  className="inline-flex items-center gap-1 hover:text-slate-900"
                >
                  Serapan
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-5 py-3 text-center">Status</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-5 py-12 text-center text-sm text-slate-400"
                >
                  Tidak ada proyek yang sesuai filter saat ini.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.key} className="transition hover:bg-slate-50/80">
                  <td className="px-5 py-3.5">
                    <div className="flex flex-col">
                      <span className="font-semibold text-slate-900">
                        {r.nama}
                      </span>
                      <span className="text-xs text-slate-500">
                        {r.kode ? `${r.kode} · ` : ""}
                        {r.klien}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-right font-medium text-slate-800 tabular-nums">
                    {formatIDR(r.nilaiKontrak)}
                  </td>
                  <td className="px-4 py-3.5 text-right text-slate-700 tabular-nums">
                    {formatIDR(r.biayaReal)}
                  </td>
                  <td
                    className={`px-4 py-3.5 text-right font-semibold tabular-nums ${
                      r.sisaBudget < 0 ? "text-rose-600" : "text-emerald-700"
                    }`}
                  >
                    {formatIDR(r.sisaBudget)}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${getBarColor(r.serapan)}`}
                          style={{
                            width: `${Math.min(Math.max(r.serapan, 0), 100)}%`,
                          }}
                        />
                      </div>
                      <span className="w-12 text-right text-xs font-medium text-slate-600 tabular-nums">
                        {r.serapan.toFixed(1)}%
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadge(
                        r.status
                      )}`}
                    >
                      {r.status}
                    </span>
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
                  {formatIDR(totals.kontrak)}
                </td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {formatIDR(totals.biaya)}
                </td>
                <td
                  className={`px-4 py-3 text-right tabular-nums ${
                    totals.sisa < 0 ? "text-rose-600" : "text-emerald-700"
                  }`}
                >
                  {formatIDR(totals.sisa)}
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-slate-600">
                  {totals.kontrak > 0
                    ? `${((totals.biaya / totals.kontrak) * 100).toFixed(1)}%`
                    : "0.0%"}
                </td>
                <td />
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
