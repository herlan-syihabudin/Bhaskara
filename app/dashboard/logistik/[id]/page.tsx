"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, CheckCircle2, FileSpreadsheet, Truck } from "lucide-react";

type LogistikRow = {
  rowNumber: number;
  log_id: string;
  mr_id: string;
  project_id: string;
  no_po: string;
  no_sj: string;
  vendor_id: string;
  tgl_kirim: string;
  tgl_terima: string;
  qty_terima: string;
  status_terima: string;
  file_url: string;
  nama_item?: string;
  qty_mr?: string;
  satuan?: string;
  nama_vendor?: string;
};

function safeStr(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

function isDeliveredStatus(status: unknown) {
  const s = safeStr(status).trim().toUpperCase();
  return (
    s.includes("RECEIVED") ||
    s.includes("DELIVERED") ||
    s.includes("DITERIMA") ||
    s.includes("SELESAI")
  );
}

function isUrl(val: unknown) {
  return /^https?:\/\//i.test(safeStr(val).trim());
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submittingKey, setSubmittingKey] = useState<string | null>(null);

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
        no_po: safeStr(r?.no_po),
        no_sj: safeStr(r?.no_sj),
        vendor_id: safeStr(r?.vendor_id),
        tgl_kirim: safeStr(r?.tgl_kirim),
        tgl_terima: safeStr(r?.tgl_terima),
        qty_terima: safeStr(r?.qty_terima),
        status_terima: safeStr(r?.status_terima || r?.status),
        file_url: safeStr(r?.file_url),
        nama_item: safeStr(r?.nama_item),
        qty_mr: safeStr(r?.qty_mr),
        satuan: safeStr(r?.satuan),
        nama_vendor: safeStr(r?.nama_vendor),
      }));

      setRows(normalized);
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

  const groupedByMr = useMemo(() => {
    const map = new Map<string, LogistikRow[]>();
    for (const row of rows) {
      const key = safeStr(row.mr_id).trim() || "TANPA-MR";
      const arr = map.get(key) ?? [];
      arr.push(row);
      map.set(key, arr);
    }
    return Array.from(map.entries());
  }, [rows]);

  async function handleMarkDelivered(row: LogistikRow, key: string) {
    const noSj = window.prompt("Nomor Surat Jalan (SJ):", row.no_sj || "");
    if (noSj === null) return;

    const qtyInput = window.prompt(
      "Qty diterima:",
      row.qty_terima || row.qty_mr || "1"
    );
    if (qtyInput === null) return;

    setSubmittingKey(key);
    try {
      const res = await fetch("/api/logistik", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rowNumber: row.rowNumber,
          log_id: row.log_id,
          mr_id: row.mr_id,
          project_id: row.project_id,
          no_sj: safeStr(noSj).trim(),
          qty_terima: Number(qtyInput) || 0,
          tgl_terima: new Date().toISOString().slice(0, 10),
          status_terima: "Diterima (GR)",
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(safeStr(json?.error) || `Gagal update (${res.status})`);
      }
      await loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal menyimpan GR");
    } finally {
      setSubmittingKey(null);
    }
  }

  if (loading) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-10 text-sm text-slate-500">
        Memuat data logistik proyek {projectId || "..."}...
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            href={
              projectId
                ? `/dashboard/purchasing/${encodeURIComponent(projectId)}`
                : "/dashboard/purchasing"
            }
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Detail MR Proyek
          </Link>
          <h1 className="mt-2 flex items-center gap-2 text-2xl font-bold text-slate-900">
            <Truck className="h-6 w-6 text-indigo-600" />
            Logistik – Proyek {projectId || "Semua"}
          </h1>
          <p className="text-sm text-slate-500">
            Sumber: tab <code>LOGISTIK</code> di <code>DB_BBM_ERP</code>
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
          <FileSpreadsheet className="h-3.5 w-3.5" />
          {rows.length} baris PO/PR
        </span>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {!error && groupedByMr.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Belum ada data logistik / pengiriman untuk proyek{" "}
          {projectId || "ini"}.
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
                {items.map((row, idx) => {
                  const rowKey = `${row.rowNumber}-${row.log_id || idx}`;
                  const done = isDeliveredStatus(row.status_terima);
                  return (
                    <tr key={rowKey}>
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
                        {isUrl(row.file_url) ? (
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
                        {done ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Delivered
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={submittingKey === rowKey}
                            onClick={() => handleMarkDelivered(row, rowKey)}
                            className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                          >
                            {submittingKey === rowKey
                              ? "Menyimpan..."
                              : "Delivered"}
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
    </section>
  );
}
