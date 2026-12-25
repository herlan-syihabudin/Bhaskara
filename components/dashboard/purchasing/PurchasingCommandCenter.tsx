"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Filter,
  Package,
  PackageCheck,
  Plus,
  RefreshCw,
  ShoppingCart,
  Truck,
  Warehouse,
} from "lucide-react";
import KpiCard from "@/components/dashboard/KpiCard";
import ProcurementTable from "@/components/dashboard/purchasing/ProcurementTable";
import type { PurchasingSummary } from "@/lib/types/purchasing";

export type OverviewPoItem = {
  rowNumber?: number;
  no_po: string;
  mr_id: string;
  project_id: string;
  vendor_id: string;
  vendor_name: string;
  vendor_status?: string;
  qty_po?: number;
  total_po: number;
  status_po?: string;
  no_sj?: string;
  tgl_terima?: string;
  qty_terima?: number;
  status_terima: string;
  is_anomaly_zero?: boolean;
};

export type OverviewInvoiceItem = {
  rowNumber?: number;
  invoice_id: string;
  no_invoice: string;
  tgl_invoice?: string;
  jatuh_tempo?: string;
  no_po: string;
  mr_id?: string;
  project_id: string;
  vendor_id?: string;
  vendor_name: string;
  nilai_invoice: number;
  total_po: number;
  selisih_rp?: number;
  status_terima?: string;
  no_faktur_pajak?: string;
  status_3way: string;
  catatan_selisih?: string;
  status_ap?: string;
};

export type OverviewVendorPerf = {
  vendor_id: string;
  vendor_name: string;
  po_count: number;
  spend: number;
  mismatch_count: number;
};

export type PurchasingOverviewPayload = {
  generatedAt?: string;
  projects: string[];
  kpis: {
    totalMr: number;
    pendingMr: number;
    totalPo: number;
    totalPoSpend: number;
    openGr: number;
    invoiceCount: number;
    matchedCount: number;
    mismatchCount: number;
    readyApCount: number;
    matchRate: number;
    exceptionCount: number;
  };
  pipeline: {
    mr: { count: number; pending: number };
    po: { count: number; spend: number };
    gr: { done: number; total: number };
    invoice: { total: number; mismatch: number };
    ap: { ready: number };
  };
  exceptions: {
    anomalyPo: OverviewPoItem[];
    mismatchInvoices: OverviewInvoiceItem[];
  };
  topVendors: OverviewVendorPerf[];
  mrSummary: PurchasingSummary[];
  poList: OverviewPoItem[];
  invoices: OverviewInvoiceItem[];
};

function fmtRp(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(n) ? n : 0);
}

function toneBadge(status: string) {
  const s = (status || "").toUpperCase();
  if (s === "READY_AP" || s === "MATCHED" || s.includes("RECEIVED") || s.includes("DITERIMA")) {
    return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
  }
  if (s === "MISMATCH" || s.includes("HOLD") || s === "ANOMALY") {
    return "bg-rose-50 text-rose-700 ring-1 ring-rose-200";
  }
  return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
}

type Props = {
  initialData: PurchasingOverviewPayload | null;
  initialError: string | null;
};

export default function PurchasingCommandCenter({
  initialData,
  initialError,
}: Props) {
  const [data, setData] = useState<PurchasingOverviewPayload | null>(initialData);
  const [projectFilter, setProjectFilter] = useState<string>("ALL");
  const [search, setSearch] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"ALL" | "MR" | "PO_GR" | "INVOICE">("ALL");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(initialError);

  const fetchOverview = useCallback(async (projectId: string, query: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (projectId && projectId !== "ALL") params.set("projectId", projectId);
      if (query.trim()) params.set("q", query.trim());

      const qs = params.toString();
      const res = await fetch(`/api/purchasing/overview${qs ? `?${qs}` : ""}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || `Gagal memuat overview (HTTP ${res.status}).`);
      }
      setData(json as PurchasingOverviewPayload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data procurement.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounce query/filter changes after initial mount so SSR data stays untouched on first paint
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    if (!hydrated) {
      setHydrated(true);
      return;
    }
    const timer = setTimeout(() => {
      fetchOverview(projectFilter, search);
    }, 220);
    return () => clearTimeout(timer);
  }, [projectFilter, search, hydrated, fetchOverview]);

  const projects = useMemo(() => {
    const list = data?.projects ?? [];
    return ["ALL", ...list.filter((p) => p && p.toUpperCase() !== "ALL")];
  }, [data?.projects]);

  const kpis = data?.kpis;
  const pipeline = data?.pipeline;
  const mrItems = data?.mrSummary ?? [];
  const poList = data?.poList ?? [];
  const invoices = data?.invoices ?? [];
  const anomalyPo = data?.exceptions?.anomalyPo ?? [];
  const mismatchInv = data?.exceptions?.mismatchInvoices ?? [];
  const topVendors = data?.topVendors ?? [];
  const maxVendorSpend = Math.max(1, ...topVendors.map((v) => v.spend || 0));

  const mrCompletionRate = useMemo(() => {
    if (!mrItems.length) return 0;
    const done = mrItems.filter((r) => {
      const s = String(r.status || "").trim().toUpperCase();
      return s === "DONE" || s === "SELESAI" || s === "CLOSED" || s === "RECEIVED";
    }).length;
    return (done / mrItems.length) * 100;
  }, [mrItems]);

  const totalItemMr = useMemo(
    () => mrItems.reduce((sum, r) => sum + (Number(r.jumlahItem) || 0), 0),
    [mrItems]
  );

  const pipelineCards = [
    {
      title: "1. MR / PR",
      metric: `${pipeline?.mr.count ?? 0} MR`,
      desc: `${pipeline?.mr.pending ?? 0} menunggu review`,
      status: "Aktif",
      tone: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
      href: "/dashboard/purchasing/mr",
      Icon: ClipboardList,
    },
    {
      title: "2. RFQ & Vendor",
      metric: "Master Ready",
      desc: "Kode vendor & validasi status",
      status: "Tahap Lanjut",
      tone: "bg-slate-100 text-slate-600",
      href: "/dashboard/purchasing/vendors",
      Icon: FileSpreadsheet,
    },
    {
      title: "3. PO / SPK",
      metric: `${pipeline?.po.count ?? 0} PO`,
      desc: fmtRp(pipeline?.po.spend ?? 0),
      status: "Aktif",
      tone: "bg-slate-900 text-white",
      href: "/dashboard/purchasing/po",
      Icon: ShoppingCart,
    },
    {
      title: "4. Goods Receipt",
      metric: `${pipeline?.gr.done ?? 0}/${pipeline?.gr.total ?? 0} GR`,
      desc: "Surat Jalan partial / full",
      status: "Tahap 4",
      tone: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200",
      href: "/dashboard/logistik?view=gr",
      Icon: Warehouse,
    },
    {
      title: "5. 3-Way → AP",
      metric: `${pipeline?.ap.ready ?? 0} Ready AP`,
      desc: `${pipeline?.invoice.mismatch ?? 0} mismatch`,
      status: "Integrasi AP",
      tone: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
      href: "/dashboard/purchasing/invoices",
      Icon: FileCheck2,
    },
  ];

  return (
    <section className="space-y-6">
      {/* 1. Header & Quick Actions */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-200">
            Supply Chain · Procurement Command Center
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Procurement Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Satu sumber data untuk MR, komitmen PO, penerimaan barang (GR), 3-Way Match, dan kesiapan handoff Finance AP.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => fetchOverview(projectFilter, search)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <Link
            href="/dashboard/purchasing/mr"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Buat MR
          </Link>
          <Link
            href="/dashboard/purchasing/po"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            <FileText className="h-3.5 w-3.5" />
            Terbitkan PO
          </Link>
          <Link
            href="/dashboard/purchasing/invoices"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
          >
            <BadgeCheck className="h-3.5 w-3.5" />
            3-Way Match
          </Link>
          <Link
            href="/dashboard/logistik?view=monitoring"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Truck className="h-3.5 w-3.5" />
            Logistics
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Global Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 px-2 text-xs font-medium text-slate-500">
            <Filter className="h-3.5 w-3.5" /> Proyek:
          </span>
          {projects.map((prj) => (
            <button
              key={prj}
              type="button"
              onClick={() => setProjectFilter(prj)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                projectFilter === prj
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {prj}
            </button>
          ))}
        </div>

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari No. PO, Invoice, MR, atau Vendor..."
          className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-800 outline-none transition focus:border-indigo-500 focus:bg-white sm:w-72"
        />
      </div>

      {/* Error Banner */}
      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="font-semibold">Data procurement belum bisa dimuat penuh</p>
            <p className="mt-0.5 text-xs text-rose-700">{error}</p>
          </div>
        </div>
      )}

      {/* 2. Executive KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Komitmen PO"
          value={error && !data ? "—" : fmtRp(kpis?.totalPoSpend ?? 0)}
          type="text"
          sublabel={`${kpis?.totalPo ?? 0} PO · ${totalItemMr} item MR`}
          icon={<ShoppingCart className="h-4 w-4" />}
          accent="indigo"
        />
        <KpiCard
          title="PO Belum Full GR"
          value={error && !data ? "—" : kpis?.openGr ?? 0}
          type={error && !data ? "text" : "number"}
          sublabel={`${kpis?.pendingMr ?? 0} MR menunggu approval`}
          icon={<Truck className="h-4 w-4" />}
          accent={(kpis?.openGr ?? 0) > 0 ? "amber" : "emerald"}
        />
        <KpiCard
          title="3-Way Match Rate"
          value={error && !data ? "—" : `${kpis?.matchRate ?? 0}%`}
          type="text"
          sublabel={`${kpis?.matchedCount ?? 0} matched · ${kpis?.readyApCount ?? 0} siap AP`}
          icon={<CheckCircle2 className="h-4 w-4" />}
          accent="emerald"
        />
        <KpiCard
          title="Exception Queue"
          value={error && !data ? "—" : kpis?.exceptionCount ?? 0}
          type={error && !data ? "text" : "number"}
          sublabel={`${anomalyPo.length} PO Rp0 · ${mismatchInv.length} inv selisih`}
          icon={<Clock className="h-4 w-4" />}
          accent={(kpis?.exceptionCount ?? 0) > 0 ? "rose" : "slate"}
        />
      </div>

      {/* 3. End-to-End Procurement Pipeline */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Pipeline Operasional Procure-to-Pay
            </h2>
            <p className="text-xs text-slate-500">
              Rasio proyek MR selesai: <span className="font-semibold text-slate-800 tabular-nums">{mrCompletionRate.toFixed(1)}%</span> · klik tahap untuk masuk ke modul terkait.
            </p>
          </div>
          {data?.generatedAt && (
            <span className="text-[11px] text-slate-400">
              Sync: {new Date(data.generatedAt).toLocaleTimeString("id-ID")}
            </span>
          )}
        </div>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all"
            style={{ width: `${Math.min(Math.max(mrCompletionRate, 0), 100)}%` }}
          />
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {pipelineCards.map((step) => {
            const Icon = step.Icon;
            return (
              <Link
                key={step.title}
                href={step.href}
                className="group rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 transition hover:border-indigo-300 hover:bg-indigo-50/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <Icon className="h-4 w-4 shrink-0 text-slate-700" />
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${step.tone}`}>
                    {step.status}
                  </span>
                </div>
                <p className="mt-2.5 text-xs font-semibold text-slate-900">{step.title}</p>
                <p className="mt-0.5 font-mono text-sm font-bold tabular-nums text-slate-900">
                  {step.metric}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">{step.desc}</p>
              </Link>
            );
          })}
        </div>
      </div>

      {/* 4. Exception Queue + Top Vendor Spend */}
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Exception & Anomaly Queue</h2>
              <p className="text-xs text-slate-500">
                Prioritas audit: PO bernilai Rp0 dan Invoice berstatus MISMATCH sebelum handoff AP.
              </p>
            </div>
            <Link
              href="/dashboard/purchasing/invoices"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              Buka antrean invoice
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {anomalyPo.length === 0 && mismatchInv.length === 0 ? (
              <div className="p-6 text-center text-xs text-emerald-700">
                Bersih — tidak ada anomali PO Rp0 atau Invoice MISMATCH pada filter aktif.
              </div>
            ) : (
              <>
                {anomalyPo.map((p) => (
                  <div key={p.no_po} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
                    <div>
                      <span className="font-mono font-semibold text-slate-900">{p.no_po}</span>
                      <span className="ml-2 text-slate-500">
                        {p.project_id} · {p.vendor_name} · Total PO Rp0
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`rounded-full px-2 py-0.5 font-semibold ${toneBadge("ANOMALY")}`}>
                        PO ANOMALY
                      </span>
                      <Link href="/dashboard/purchasing/po" className="font-semibold text-indigo-600 hover:underline">
                        Cek PO
                      </Link>
                    </div>
                  </div>
                ))}
                {mismatchInv.map((inv) => (
                  <div key={inv.invoice_id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
                    <div>
                      <span className="font-mono font-semibold text-slate-900">{inv.no_invoice}</span>
                      <span className="ml-2 text-slate-500">
                        {inv.no_po} · {inv.catatan_selisih || "Ada selisih"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`rounded-full px-2 py-0.5 font-semibold ${toneBadge("MISMATCH")}`}>
                        MISMATCH
                      </span>
                      <Link href="/dashboard/purchasing/invoices" className="font-semibold text-indigo-600 hover:underline">
                        Review
                      </Link>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Vendor Spend & Health</h2>
              <p className="text-xs text-slate-500">Top vendor berdasarkan komitmen PO.</p>
            </div>
            <Link href="/dashboard/purchasing/vendors" className="text-xs font-semibold text-indigo-600 hover:underline">
              Master
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {topVendors.length === 0 ? (
              <p className="text-xs text-slate-400">Belum ada data vendor.</p>
            ) : (
              topVendors.map((v) => (
                <div key={v.vendor_id || v.vendor_name} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-medium text-slate-800">{v.vendor_name}</span>
                    <span className="shrink-0 font-mono font-semibold tabular-nums text-slate-900">
                      {fmtRp(v.spend)}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{ width: `${Math.round(((v.spend || 0) / maxVendorSpend) * 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>{v.po_count} PO</span>
                    <span>{v.mismatch_count > 0 ? `${v.mismatch_count} mismatch` : "0 mismatch"}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 5. Operational Tabs (MR Monitoring / PO & GR / Invoice Verification) */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: "ALL", label: "Semua Ringkasan" },
              { id: "MR", label: `MR Monitoring (${mrItems.length})` },
              { id: "PO_GR", label: `PO & GR (${poList.length})` },
              { id: "INVOICE", label: `Invoices (${invoices.length})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id as typeof activeTab)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === t.id
                    ? "bg-slate-900 text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {(activeTab === "ALL" || activeTab === "MR") && (
          <ProcurementTable items={mrItems} />
        )}

        {(activeTab === "ALL" || activeTab === "PO_GR") && (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <div className="flex items-center gap-2">
                <PackageCheck className="h-4 w-4 text-slate-700" />
                <h2 className="text-sm font-bold text-slate-900">PO & Delivery / GR Monitoring</h2>
              </div>
              <Link href="/dashboard/logistik?view=gr" className="text-xs font-semibold text-indigo-600 hover:underline">
                Input GR
              </Link>
            </div>
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                  <th className="px-4 py-2.5">No. PO / MR</th>
                  <th className="px-4 py-2.5">Proyek</th>
                  <th className="px-4 py-2.5">Vendor</th>
                  <th className="px-4 py-2.5 text-right">Total PO</th>
                  <th className="px-4 py-2.5">Status GR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {poList.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-xs text-slate-400">
                      Belum ada PO yang cocok dengan filter.
                    </td>
                  </tr>
                ) : (
                  poList.map((p) => (
                    <tr key={p.no_po} className="hover:bg-slate-50/70">
                      <td className="px-4 py-2.5 text-xs">
                        <div className="font-mono font-semibold text-slate-900">{p.no_po}</div>
                        <div className="text-slate-500">{p.mr_id || "—"}</div>
                      </td>
                      <td className="px-4 py-2.5 text-xs text-slate-700">{p.project_id || "—"}</td>
                      <td className="px-4 py-2.5 text-xs text-slate-700">{p.vendor_name}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-xs font-semibold tabular-nums text-slate-900">
                        {fmtRp(p.total_po)}
                      </td>
                      <td className="px-4 py-2.5 text-xs">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${toneBadge(p.status_terima)}`}>
                          {p.status_terima}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {(activeTab === "ALL" || activeTab === "INVOICE") && (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-slate-700" />
                <h2 className="text-sm font-bold text-slate-900">Invoice Verification Snapshot (3-Way Match)</h2>
              </div>
              <Link href="/dashboard/purchasing/invoices" className="text-xs font-semibold text-indigo-600 hover:underline">
                Kelola AP Handoff
              </Link>
            </div>
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                  <th className="px-4 py-2.5">No. Invoice</th>
                  <th className="px-4 py-2.5">No. PO</th>
                  <th className="px-4 py-2.5">Vendor</th>
                  <th className="px-4 py-2.5 text-right">Nilai Invoice</th>
                  <th className="px-4 py-2.5 text-center">3-Way</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-xs text-slate-400">
                      Belum ada invoice tercatat.
                    </td>
                  </tr>
                ) : (
                  invoices.map((inv) => (
                    <tr key={inv.invoice_id || inv.no_invoice} className="hover:bg-slate-50/70">
                      <td className="px-4 py-2.5 font-mono text-xs font-semibold text-slate-900">
                        {inv.no_invoice}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs text-slate-700">{inv.no_po}</td>
                      <td className="px-4 py-2.5 text-xs text-slate-700">{inv.vendor_name}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-xs font-semibold tabular-nums text-slate-900">
                        {fmtRp(inv.nilai_invoice)}
                      </td>
                      <td className="px-4 py-2.5 text-center">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${toneBadge(inv.status_3way)}`}>
                          {inv.status_3way}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
