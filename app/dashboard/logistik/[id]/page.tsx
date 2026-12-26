"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, CheckCircle2, FileSpreadsheet, Truck } from "lucide-react";
import GrModal, {
  type GrTargetRow,
} from "@/components/dashboard/logistik/GrModal";

type LogistikRow = GrTargetRow & {
  vendor_id: string;
  tgl_kirim: string;
  qty_terima: string;
  status_terima: string;
  nama_vendor?: string;
  project_name?: string;
};

type QueueFilter = "ALL" | "PENDING" | "PARTIAL" | "RECEIVED";

function safeStr(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

function isPartialStatus(status: unknown): boolean {
  const s = safeStr(status).trim().toUpperCase();
  return s.includes("PARTIAL");
}

function isDeliveredStatus(status: unknown): boolean {
  const s = safeStr(status).trim().toUpperCase();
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
  const status = safeStr(row?.status_terima);
  if (isPartialStatus(status)) return "PARTIAL";
  if (isDeliveredStatus(status)) return "RECEIVED";
  return "PENDING";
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
        tgl_kirim: safeStr(r?.tgl_kirim),
        tgl_terima: safeStr(r?.tgl_terima),
        qty_terima: safeStr(r?.qty_terima),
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
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Log ID</th>
                  <th className="px-4 py-3">Material / No. PO</th>
                  <th className="px-4 py-3">Vendor</th>
                  <th className="px-4 py-3">No. SJ</th>
                  <th className="px-4 py-3">Qty Terima</th>
                  <th className="px-4 py-3">Status Terima</th>
                  <th className="px-4 py-3">File</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((row) => {
                  const bucket = bucketOf(row);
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
                          {row.qty_mr
                            ? ` · MR Qty: ${row.qty_mr} ${row.satuan ?? ""}`
                            : ""}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                        {row.nama_vendor || row.vendor_id || "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                        {row.no_sj || "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 tabular-nums text-slate-700">
                        {row.qty_terima || "—"}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700">
                        {row.status_terima || "—"}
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
