"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  FileSpreadsheet,
  Truck,
} from "lucide-react";
import GrModal, {
  type GrTargetRow,
} from "@/components/dashboard/logistik/GrModal";

type LogisticsKode =
  | "WAITING_DELIVERY"
  | "IN_TRANSIT"
  | "PARTIALLY_RECEIVED"
  | "RECEIVED"
  | "CANCELLED";

type LogistikRow = GrTargetRow & {
  vendor_id: string;
  tgl_po?: string;
  tgl_kirim: string;
  qty_terima: string;
  qty_dipesan?: number;
  qty_dikirim?: number;
  qty_diterima_kumulatif?: number;
  qty_outstanding?: number;
  status_po?: string;
  status_kode?: LogisticsKode;
  can_gr?: boolean;
  status_terima: string;
  nama_vendor?: string;
  project_name?: string;
};

type QueueFilter = "ALL" | "PENDING" | "PARTIAL" | "RECEIVED";

function safeStr(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

function toNum(v: unknown): number {
  const n = Number(String(v ?? "").replace(",", ".").replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

function isPartialStatus(row: LogistikRow): boolean {
  if (row.status_kode === "PARTIALLY_RECEIVED") return true;
  const s = safeStr(row.status_terima).trim().toUpperCase();
  return s.includes("PARTIAL");
}

function isDeliveredStatus(row: LogistikRow): boolean {
  if (row.status_kode === "RECEIVED") return true;
  const s = safeStr(row.status_terima).trim().toUpperCase();
  return (
    s.includes("RECEIVED") ||
    s.includes("DELIVERED") ||
    s.includes("DITERIMA") ||
    s.includes("SELESAI")
  );
}

function isUrl(val: unknown): boolean {
  return /^https?:\/\//i.test(safeStr(val).trim());
}

function bucketOf(row: LogistikRow): Exclude<QueueFilter, "ALL"> {
  if (isPartialStatus(row)) return "PARTIAL";
  if (isDeliveredStatus(row)) return "RECEIVED";
  return "PENDING";
}

function getRowBadge(row: LogistikRow) {
  const kode = row.status_kode;
  if (kode === "CANCELLED") {
    return {
      label: "CANCELLED",
      cls: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
    };
  }
  if (bucketOf(row) === "RECEIVED") {
    return {
      label: "RECEIVED",
      cls: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    };
  }
  if (bucketOf(row) === "PARTIAL") {
    return {
      label: "PARTIALLY RECEIVED",
      cls: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
    };
  }
  if (kode === "IN_TRANSIT" || safeStr(row.no_sj).trim()) {
    return {
      label: "IN TRANSIT",
      cls: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200",
    };
  }
  return {
    label: "WAITING DELIVERY",
    cls: "bg-slate-100 text-slate-700 ring-1 ring-slate-200",
  };
}

function toGrTargetRow(row: LogistikRow): GrTargetRow {
  return {
    rowNumber: row.rowNumber,
    log_id: row.log_id,
    mr_id: row.mr_id,
    project_id: row.project_id,
    no_po: row.no_po,
    no_sj: row.no_sj,
    nama_item: row.nama_item,
    qty_mr: row.qty_mr,
    satuan: row.satuan,
    qty_terima: row.qty_terima,
    tgl_terima: row.tgl_terima,
    file_url: row.file_url,
    status_terima: row.status_terima,
    catatan: row.catatan,
  };
}

export default function LogistikPage() {
  const params = useParams<{ id?: string }>();
  const projectId = useMemo(() => {
    const raw = safeStr(params?.id);
    if (!raw) return "";
    try {
      return decodeURIComponent(raw);
    } catch {
      return raw;
    }
  }, [params?.id]);

  const [rows, setRows] = useState<LogistikRow[]>([]);
  const [projectName, setProjectName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<QueueFilter>("ALL");
  const [activeGrRow, setActiveGrRow] = useState<GrTargetRow | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const query = projectId
        ? `?project_id=${encodeURIComponent(projectId)}`
        : "";
      const res = await fetch(`/api/logistik${query}`, { cache: "no-store" });
      const json = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(
          safeStr(json?.error) ||
            `Gagal memuat data logistik (HTTP ${res.status})`
        );
      }

      const rawList = Array.isArray(json)
        ? json
        : Array.isArray(json?.items)
        ? json.items
        : [];

      const normalized: LogistikRow[] = rawList.map((r: any, i: number) => ({
        rowNumber: Number(r?.rowNumber) || i + 2,
        log_id: safeStr(r?.log_id),
        mr_id: safeStr(r?.mr_id),
        project_id: safeStr(r?.project_id),
        project_name: safeStr(r?.project_name),
        no_po: safeStr(r?.no_po),
        no_sj: safeStr(r?.no_sj),
        vendor_id: safeStr(r?.vendor_id),
        tgl_po: safeStr(r?.tgl_po),
        tgl_kirim: safeStr(r?.tgl_kirim),
        tgl_terima: safeStr(r?.tgl_terima),
        qty_terima: safeStr(r?.qty_terima),
        qty_dipesan:
          r?.qty_dipesan != null ? toNum(r.qty_dipesan) : toNum(r?.qty_mr),
        qty_dikirim: r?.qty_dikirim != null ? toNum(r.qty_dikirim) : 0,
        qty_diterima_kumulatif:
          r?.qty_diterima_kumulatif != null
            ? toNum(r.qty_diterima_kumulatif)
            : toNum(r?.qty_terima),
        qty_outstanding:
          r?.qty_outstanding != null ? toNum(r.qty_outstanding) : 0,
        status_po: safeStr(r?.status_po),
        status_kode: r?.status_kode,
        can_gr: r?.can_gr !== false,
        status_terima: safeStr(r?.status_terima || r?.status),
        file_url: safeStr(r?.file_url),
        catatan: safeStr(r?.catatan),
        nama_item: safeStr(r?.nama_item),
        qty_mr: safeStr(r?.qty_mr),
        satuan: safeStr(r?.satuan),
        nama_vendor: safeStr(r?.nama_vendor),
      }));

      setRows(normalized);

      const fromApiMap =
        projectId && json?.projects?.[projectId.toLowerCase()]
          ? safeStr(json.projects[projectId.toLowerCase()])
          : "";
      setProjectName(normalized[0]?.project_name || fromApiMap || "");
    } catch (err) {
      setRows([]);
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const counts = useMemo(() => {
    const c = { ALL: rows.length, PENDING: 0, PARTIAL: 0, RECEIVED: 0 };
    for (const r of rows) c[bucketOf(r)] += 1;
    return c;
  }, [rows]);

  const filteredRows = useMemo(() => {
    if (filter === "ALL") return rows;
    return rows.filter((r) => bucketOf(r) === filter);
  }, [rows, filter]);

  const groupedByMr = useMemo(() => {
    const map = new Map<string, LogistikRow[]>();
    for (const row of filteredRows) {
      const key = row.mr_id || "TANPA-MR";
      const arr = map.get(key) ?? [];
      arr.push(row);
      map.set(key, arr);
    }
    return Array.from(map.entries());
  }, [filteredRows]);

  if (loading) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-10 text-sm text-slate-500">
        Memuat data logistik proyek {projectId}...
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            href="/dashboard/logistik"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Dashboard Logistik
          </Link>
          <h1 className="mt-2 flex items-center gap-2 text-2xl font-bold text-slate-900">
            <Truck className="h-6 w-6 text-indigo-600" />
            Logistik – {projectName || `Proyek ${projectId}`}
          </h1>
          <p className="text-sm text-slate-500">
            Kode: <span className="font-medium text-slate-700">{projectId}</span>{" "}
            · Sumber: tab <code>LOGISTIK</code> di <code>DB_BBM_ERP</code>
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
          <FileSpreadsheet className="h-3.5 w-3.5" />
          {rows.length} baris PO/PR
        </span>
      </div>

      {/* Filter Queue */}
      <div className="flex flex-wrap gap-2">
        {(["ALL", "PENDING", "PARTIAL", "RECEIVED"] as QueueFilter[]).map(
          (key) => {
            const active = filter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-slate-900 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {key} ({counts[key]})
              </button>
            );
          }
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {!error && groupedByMr.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Belum ada data logistik untuk filter ini.
        </div>
      )}

      {groupedByMr.map(([mrId, items]) => (
        <div
          key={mrId}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3">
            <p className="text-sm font-semibold text-slate-900">MR: {mrId}</p>
            <span className="text-xs text-slate-500">{items.length} item</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Log ID</th>
                  <th className="px-4 py-3">Material / No. PO</th>
                  <th className="px-4 py-3">Vendor</th>
                  <th className="px-4 py-3">No. SJ</th>
                  <th className="px-4 py-3">Qty Ringkasan</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">File</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((row) => {
                  const bucket = bucketOf(row);
                  const badge = getRowBadge(row);
                  const dipesan = row.qty_dipesan ?? toNum(row.qty_mr);
                  const dikirim = row.qty_dikirim ?? 0;
                  const diterima =
                    row.qty_diterima_kumulatif ?? toNum(row.qty_terima);
                  const sisa =
                    row.qty_outstanding ?? Math.max(0, dipesan - diterima);
                  const blockedByPo =
                    row.can_gr === false || row.status_kode === "CANCELLED";

                  return (
                    <tr key={`${row.rowNumber}-${row.log_id}`}>
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                        {row.log_id || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-800">
                          {row.nama_item || row.no_po || "—"}
                        </div>
                        <div className="text-xs text-slate-500">
                          PO/PR: {row.no_po || "—"}
                          {row.status_po ? ` · PO: ${row.status_po}` : ""}
                          {row.tgl_po ? ` · Tgl PO: ${row.tgl_po}` : ""}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                        {row.nama_vendor || row.vendor_id || "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                        {row.no_sj || "—"}
                      </td>
                      <td className="px-4 py-3 text-xs tabular-nums text-slate-700">
                        <div>
                          Dipesan: <strong>{dipesan}</strong> | Dikirim:{" "}
                          <strong>{dikirim}</strong>
                        </div>
                        <div className="text-slate-500">
                          Diterima: <strong>{diterima}</strong> | Sisa:{" "}
                          <strong className="text-indigo-700">{sisa}</strong>{" "}
                          {row.satuan || ""}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                        <div className="mt-1 text-[11px] text-slate-500">
                          {row.status_terima || "—"}
                        </div>
                        {row.catatan && (
                          <div className="mt-0.5 text-[11px] text-slate-400">
                            Catatan: {row.catatan}
                          </div>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {row.file_url && isUrl(row.file_url) ? (
                          <a
                            href={row.file_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-indigo-600 underline"
                          >
                            Buka File
                          </a>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        {bucket === "RECEIVED" ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Received
                          </span>
                        ) : blockedByPo ? (
                          <span
                            title="PO belum ISSUED atau sudah CANCELLED"
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 ring-1 ring-rose-200"
                          >
                            <AlertTriangle className="h-3.5 w-3.5" />
                            PO Belum ISSUED
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setActiveGrRow(toGrTargetRow(row))}
                            className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                          >
                            {bucket === "PARTIAL" ? "Lanjut GR" : "Input GR"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ))}

      {activeGrRow && (
        <GrModal
          row={activeGrRow}
          onClose={() => setActiveGrRow(null)}
          onSaved={async () => {
            setActiveGrRow(null);
            await loadData();
          }}
        />
      )}
    </section>
  );
}
