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
  Download,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Filter,
  PackageCheck,
  Plus,
  RefreshCw,
  ShoppingCart,
  Truck,
  Warehouse,
} from "lucide-react";
import KpiCard from "@/components/dashboard/KpiCard";
import ProcurementTable from "@/components/dashboard/purchasing/ProcurementTable";
import { exportToCsv } from "@/lib/export/csv";
import type { PurchasingSummary } from "@/lib/types/purchasing";

export type SourceHealthStatus = "CONNECTED" | "SOURCE_UNAVAILABLE";
export type IntegrationStatus =
  | "CONNECTED"
  | "PARTIAL_FAILURE"
  | "SOURCE_UNAVAILABLE";

export type OverviewPoItem = {
  rowNumber?: number;
  no_po: string;
  mr_id: string;
  project_id: string;
  project_name?: string;
  vendor_id: string;
  vendor_name: string;
  vendor_status?: string;
  qty_po?: number;
  total_po: number;
  status_po?: string;
  no_sj?: string;
  tgl_terima?: string;
  qty_terima?: number;
  gr_status?: "NO_GR" | "PARTIALLY_RECEIVED" | "RECEIVED";
  gr_granularity?: "ITEM_LEVEL" | "HEADER_FALLBACK";
  status_terima: string;
  is_full_gr?: boolean;
  requires_gr?: boolean;
  is_outstanding_commitment?: boolean;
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
  project_name?: string;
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

export type HealthItem = {
  id: string;
  label: string;
  count: number | null;
  availability?: SourceHealthStatus;
  status: "OK" | "WARN" | "CRITICAL" | "UNAVAILABLE";
  note: string;
  href: string;
};

export type ApprovalQueueItem = {
  mr_id: string;
  project_id: string;
  project_name?: string;
  nama_item: string;
  qty: number;
  satuan: string;
  prioritas: string;
  status: string;
  requester: string;
  approver_id?: string;
  approver_role: string;
  is_approver_unassigned?: boolean;
  is_sla_breached?: boolean;
  workflow_flags?: string[];
  tanggal: string;
  submitted_at?: string;
  aging_basis?: "SUBMITTED_AT" | "CREATED_AT";
  aging_hours: number | null;
  doc_age_hours?: number | null;
  aging_days: number | null;
  aging_label?: string;
  is_stalled: boolean;
  escalation_status?: string;
  review_url?: string;
};

export type PurchasingOverviewPayload = {
  generatedAt?: string;
  integrationStatus?: IntegrationStatus;
  sourceHealth?: Record<string, SourceHealthStatus>;
  grGranularity?: "ITEM_LEVEL" | "HEADER_FALLBACK";
  projects: string[];
  kpis: {
    totalMr: number | null;
    totalMrItems?: number | null;
    totalMrQty?: number | null;
    pendingMr: number | null;
    unassignedApproverCount?: number | null;
    totalPo: number | null;
    totalPoSpend: number | null;
    outstandingPoCommitment?: number | null;
    openGr: number | null;
    partialGrCount?: number | null;
    invoiceCount: number | null;
    matchedCount: number | null;
    mismatchCount: number | null;
    readyApCount: number | null;
    matchRate: number | null;
    matchRateBasis?: string;
    exceptionCount: number | null;
    financialExceptionCount?: number | null;
    processExceptionCount?: number | null;
    stalledApprovalCount?: number | null;
  };
  pipeline: {
    mr: { count: number | null; pending: number | null };
    po: {
      count: number | null;
      spend: number | null;
      outstanding?: number | null;
    };
    gr: { done: number | null; total: number | null };
    invoice: { total: number | null; mismatch: number | null };
    ap: { ready: number | null };
  };
  exceptions: {
    anomalyPo: OverviewPoItem[];
    mismatchInvoices: OverviewInvoiceItem[];
  };
  topVendors: OverviewVendorPerf[];
  mrSummary: PurchasingSummary[];
  poList: OverviewPoItem[];
  invoices: OverviewInvoiceItem[];
  health?: HealthItem[];
  approvalQueue?: ApprovalQueueItem[];
};

type AccentChoice = "indigo" | "emerald" | "slate" | "amber";

const ACCENT_PALETTE: Record<
  AccentChoice,
  { badge: string; bar: string; btn: string; ring: string }
> = {
  indigo: {
    badge: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200",
    bar: "bg-indigo-600",
    btn: "bg-indigo-600 hover:bg-indigo-700 text-white",
    ring: "hover:border-indigo-300 hover:bg-indigo-50/40",
  },
  emerald: {
    badge: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    bar: "bg-emerald-600",
    btn: "bg-emerald-600 hover:bg-emerald-700 text-white",
    ring: "hover:border-emerald-300 hover:bg-emerald-50/40",
  },
  slate: {
    badge: "bg-slate-100 text-slate-700 ring-1 ring-slate-200",
    bar: "bg-slate-900",
    btn: "bg-slate-900 hover:bg-slate-800 text-white",
    ring: "hover:border-slate-300 hover:bg-slate-50",
  },
  amber: {
    badge: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
    bar: "bg-amber-500",
    btn: "bg-amber-600 hover:bg-amber-700 text-white",
    ring: "hover:border-amber-300 hover:bg-amber-50/40",
  },
};

function fmtRp(n: number | null | undefined) {
  if (n == null || !Number.isFinite(n)) return "—";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);
}

function fmtNum(n: number | null | undefined) {
  if (n == null || !Number.isFinite(n)) return "—";
  return n;
}

function toneBadge(status: string) {
  const s = (status || "").toUpperCase();
  if (
    s === "READY_AP" ||
    s === "MATCHED" ||
    s.includes("LENGKAP") ||
    s === "RECEIVED" ||
    s === "DONE"
  ) {
    return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
  }
  if (s === "MISMATCH" || s.includes("HOLD") || s === "ANOMALY") {
    return "bg-rose-50 text-rose-700 ring-1 ring-rose-200";
  }
  return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
}

function ProjectDonut({
  rows,
  totalSpend,
  accentBar,
}: {
  rows: { label: string; value: number; color: string }[];
  totalSpend: number;
  accentBar: string;
}) {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const safeTotal = Math.max(1, rows.reduce((s, r) => s + r.value, 0));

  let offset = 0;
  const segments = rows.map((r) => {
    const frac = r.value / safeTotal;
    const len = frac * circumference;
    const seg = { ...r, len, offset, pct: Math.round(frac * 100) };
    offset += len;
    return seg;
  });

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="relative mx-auto flex h-28 w-28 shrink-0 items-center justify-center sm:mx-0">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="12"
          />
          {segments.map((seg) => (
            <circle
              key={seg.label}
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth="12"
              strokeDasharray={`${seg.len} ${circumference}`}
              strokeDashoffset={-seg.offset}
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[10px] font-medium text-slate-400">Spend</span>
          <span className="font-mono text-[11px] font-bold tabular-nums text-slate-900">
            {totalSpend >= 1_000_000
              ? `${(totalSpend / 1_000_000).toFixed(1)}jt`
              : fmtRp(totalSpend)}
          </span>
        </div>
      </div>

      <div className="flex-1 space-y-2 text-xs">
        {segments.length === 0 ? (
          <p className="text-slate-400">Belum ada distribusi komitmen PO.</p>
        ) : (
          segments.map((seg) => (
            <div key={seg.label} className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="truncate font-medium text-slate-700">{seg.label}</span>
              </div>
              <span className="shrink-0 font-mono text-[11px] font-semibold tabular-nums text-slate-900">
                {fmtRp(seg.value)} ({seg.pct}%)
              </span>
            </div>
          ))
        )}
        <div className="pt-1">
          <div className="flex justify-between text-[10px] text-slate-400">
            <span>Status integrasi spend</span>
            <span>Live Sheets</span>
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div className={`h-full w-full ${accentBar}`} />
          </div>
        </div>
      </div>
    </div>
  );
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
  const [accent, setAccent] = useState<AccentChoice>("indigo");
  const [activeTab, setActiveTab] = useState<"ALL" | "MR" | "PO_GR" | "INVOICE">("ALL");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(initialError);

  const palette = ACCENT_PALETTE[accent];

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

  const integrationStatus = data?.integrationStatus ?? "CONNECTED";
  const unavailableSources = useMemo(() => {
    const sh = data?.sourceHealth ?? {};
    return Object.entries(sh)
      .filter(([, st]) => st !== "CONNECTED")
      .map(([k]) => k);
  }, [data?.sourceHealth]);

  const spendByProject = useMemo(() => {
    const colors = ["#4f46e5", "#0ea5e9", "#10b981", "#f59e0b", "#64748b"];
    const map = new Map<string, number>();
    for (const p of poList) {
      const key = p.project_name || p.project_id || "Lainnya";
      map.set(key, (map.get(key) ?? 0) + (Number(p.total_po) || 0));
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([label, value], i) => ({
        label,
        value,
        color: colors[i % colors.length],
      }));
  }, [poList]);

  const openDeliveries = useMemo(
    () =>
      poList
        .filter((p) => p.requires_gr ?? !p.is_full_gr)
        .slice(0, 5),
    [poList]
  );

  const mrCompletionRate = useMemo(() => {
    if (!mrItems.length) return 0;
    const done = mrItems.filter((r) => {
      const s = String(r.status || "").trim().toUpperCase();
      return s === "DONE" || s === "SELESAI" || s === "CLOSED" || s === "RECEIVED";
    }).length;
    return (done / mrItems.length) * 100;
  }, [mrItems]);

  const totalItemMr = useMemo(
    () =>
      kpis?.totalMrItems ??
      mrItems.reduce((sum, r) => sum + (Number(r.jumlahItem) || 0), 0),
    [kpis?.totalMrItems, mrItems]
  );

  const pipelineRows = [
    {
      label: "MR Raised",
      val: fmtNum(pipeline?.mr.count),
      sub: `${fmtNum(pipeline?.mr.pending)} pending approval`,
      href: "/dashboard/purchasing/mr",
      Icon: ClipboardList,
    },
    {
      label: "RFQ & Vendor",
      val: "Ready",
      sub: "Master aktif",
      href: "/dashboard/purchasing/vendors",
      Icon: FileSpreadsheet,
    },
    {
      label: "PO Issued",
      val: fmtNum(pipeline?.po.count),
      sub: fmtRp(pipeline?.po.spend),
      href: "/dashboard/purchasing/po",
      Icon: ShoppingCart,
    },
    {
      label: "GR Completed",
      val:
        pipeline?.gr.done != null && pipeline?.gr.total != null
          ? `${pipeline.gr.done}/${pipeline.gr.total}`
          : "—",
      sub: data?.grGranularity === "ITEM_LEVEL" ? "Item-level GR" : "Header fallback",
      href: "/dashboard/logistik?view=gr",
      Icon: Warehouse,
    },
    {
      label: "Invoices Verified",
      val: fmtNum(pipeline?.invoice.total),
      sub: `${fmtNum(pipeline?.invoice.mismatch)} mismatch`,
      href: "/dashboard/purchasing/invoices",
      Icon: FileCheck2,
    },
    {
      label: "Ready for AP",
      val: fmtNum(pipeline?.ap.ready),
      sub: "Handoff finance",
      href: "/dashboard/purchasing/invoices",
      Icon: BadgeCheck,
    },
  ];

  function handleExportPoCsv() {
    exportToCsv({
      filename: `PO_Overview_${projectFilter}_${new Date().toISOString().slice(0, 10)}`,
      rows: poList,
      columns: [
        { header: "No. PO", value: (p) => p.no_po },
        { header: "No. MR", value: (p) => p.mr_id },
        { header: "Proyek", value: (p) => p.project_name || p.project_id },
        { header: "Vendor", value: (p) => p.vendor_name },
        { header: "Status PO", value: (p) => p.status_po || "" },
        { header: "Total PO", value: (p) => p.total_po },
        { header: "Status GR", value: (p) => p.status_terima },
      ],
    });
  }

  const financialExceptions =
    kpis?.financialExceptionCount ?? kpis?.exceptionCount ?? null;
  const processExceptions = kpis?.processExceptionCount ?? null;

  return (
    <section className="space-y-6">
      {/* 1. Header, Theme Switcher & Quick Actions */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <div
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-semibold ${palette.badge}`}
            >
              Supply Chain · Procurement Command Center
            </div>
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold ring-1 ${
                integrationStatus === "CONNECTED"
                  ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                  : "bg-amber-50 text-amber-800 ring-amber-200"
              }`}
            >
              {integrationStatus}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Procurement Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Satu sumber data untuk MR, komitmen PO, penerimaan barang (GR), 3-Way Match, dan kesiapan handoff AP.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2 py-1">
            {(
              [
                { id: "indigo", dot: "bg-indigo-600" },
                { id: "emerald", dot: "bg-emerald-600" },
                { id: "slate", dot: "bg-slate-900" },
                { id: "amber", dot: "bg-amber-500" },
              ] as const
            ).map((c) => (
              <button
                key={c.id}
                type="button"
                title={`Tema aksen ${c.id}`}
                onClick={() => setAccent(c.id)}
                className={`h-5 w-5 rounded-full ${c.dot} transition ${
                  accent === c.id
                    ? "ring-2 ring-offset-1 ring-slate-400"
                    : "opacity-60 hover:opacity-100"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => fetchOverview(projectFilter, search)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleExportPoCsv}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <Link
            href="/dashboard/purchasing/mr"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Buat MR
          </Link>
          <Link
            href="/dashboard/purchasing/po"
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition ${palette.btn}`}
          >
            <FileText className="h-3.5 w-3.5" />
            Terbitkan PO
          </Link>
          <Link
            href="/dashboard/logistik?view=monitoring"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Truck className="h-3.5 w-3.5" />
            Logistics
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Filter Bar */}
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
          className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-800 outline-none focus:border-slate-400 focus:bg-white sm:w-72"
        />
      </div>

      {unavailableSources.length > 0 && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <span className="font-semibold">Sebagian sumber sheet tidak tersedia:</span>{" "}
            {unavailableSources.join(", ")}. KPI terkait ditampilkan sebagai{" "}
            <span className="font-mono">—</span> agar tidak salah dibaca sebagai 0.
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="font-semibold">Data procurement belum bisa dimuat penuh</p>
            <p className="mt-0.5 text-xs text-rose-700">{error}</p>
          </div>
        </div>
      )}

      {/* BLOK 1: Top KPI Strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        <KpiCard
          title="Total MR"
          value={fmtNum(kpis?.totalMr)}
          type="number"
          sublabel={`${fmtNum(kpis?.pendingMr)} pending · ${fmtNum(totalItemMr)} baris`}
          icon={<ClipboardList className="h-4 w-4" />}
          accent="slate"
        />
        <KpiCard
          title="Purchase Orders"
          value={fmtNum(kpis?.totalPo)}
          type="number"
          sublabel={`Outstanding ${fmtRp(kpis?.outstandingPoCommitment)}`}
          icon={<ShoppingCart className="h-4 w-4" />}
          accent="indigo"
        />
        <KpiCard
          title="Total PO Issued"
          value={fmtRp(kpis?.totalPoSpend)}
          type="text"
          sublabel="Nilai PO tercatat"
          icon={<FileText className="h-4 w-4" />}
          accent="slate"
        />
        <KpiCard
          title="Open GR"
          value={fmtNum(kpis?.openGr)}
          type="number"
          sublabel={`${fmtNum(kpis?.partialGrCount ?? 0)} partial GR`}
          icon={<Truck className="h-4 w-4" />}
          accent={(kpis?.openGr ?? 0) > 0 ? "amber" : "emerald"}
        />
        <KpiCard
          title="3-Way Match"
          value={kpis?.matchRate == null ? "—" : `${kpis.matchRate}%`}
          type="text"
          sublabel={`${fmtNum(kpis?.readyApCount)} siap AP (label)`}
          icon={<CheckCircle2 className="h-4 w-4" />}
          accent="emerald"
        />
        <KpiCard
          title="Financial Exceptions"
          value={fmtNum(financialExceptions)}
          type="number"
          sublabel={`${anomalyPo.length} Rp0 · ${mismatchInv.length} selisih`}
          icon={<AlertTriangle className="h-4 w-4" />}
          accent={(financialExceptions ?? 0) > 0 ? "rose" : "slate"}
          href="/dashboard/purchasing/invoices"
        />
        <KpiCard
          title="Process Exceptions"
          value={fmtNum(processExceptions)}
          type="number"
          sublabel="Dokumen unik terdampak"
          icon={<Clock className="h-4 w-4" />}
          accent={(processExceptions ?? 0) > 0 ? "amber" : "emerald"}
          href="/dashboard/purchasing/mr?status=PENDING"
        />
      </div>

      {/* P1: Procurement Health Monitor + Approval Aging Queue */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Procurement Health Monitor
              </h2>
              <p className="text-xs text-slate-500">
                Status kesehatan proses procurement — klik kartu untuk tindak lanjut.
              </p>
            </div>
            <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-600">
              PROCESS CONTROL
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {(data?.health ?? []).map((h) => {
              const cls =
                h.status === "CRITICAL"
                  ? "border-rose-200 bg-rose-50/60 text-rose-800"
                  : h.status === "WARN"
                  ? "border-amber-200 bg-amber-50/60 text-amber-800"
                  : h.status === "UNAVAILABLE"
                  ? "border-slate-200 bg-slate-50 text-slate-500"
                  : "border-emerald-200 bg-emerald-50/60 text-emerald-800";

              return (
                <Link
                  key={h.id}
                  href={h.href}
                  className={`rounded-xl border p-3 transition hover:shadow-sm ${cls}`}
                >
                  <p className="text-[11px] font-semibold leading-tight">
                    {h.label}
                  </p>
                  <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums">
                    {fmtNum(h.count)}
                  </p>
                  <p className="mt-0.5 text-[10px] opacity-80">{h.note}</p>
                  <span className="mt-2 inline-block text-[9px] font-bold tracking-wide">
                    {h.status === "CRITICAL"
                      ? "ACTION REQUIRED"
                      : h.status === "WARN"
                      ? "NEEDS ATTENTION"
                      : h.status === "UNAVAILABLE"
                      ? "UNAVAILABLE"
                      : "HEALTHY"}
                  </span>
                </Link>
              );
            })}

            {(data?.health ?? []).length === 0 && (
              <p className="col-span-full rounded-xl border border-dashed border-slate-200 p-5 text-center text-xs text-slate-400">
                Data health monitor belum tersedia.
              </p>
            )}
          </div>
        </div>

        {/* Approval Monitoring */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Approval Monitoring
              </h2>
              <p className="text-[11px] text-slate-500">
                Dokumen tertahan paling lama
              </p>
            </div>

            <Link
              href="/dashboard/purchasing/mr?status=PENDING"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              Review →
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {(data?.approvalQueue ?? []).length === 0 ? (
              <p className="p-4 text-center text-xs text-emerald-700">
                Tidak ada dokumen menunggu approval.
              </p>
            ) : (
              (data?.approvalQueue ?? []).slice(0, 5).map((item, index) => (
                <Link
                  key={`${item.mr_id}-${index}`}
                  href={
                    item.review_url ||
                    `/dashboard/purchasing/mr?status=PENDING&mr_id=${encodeURIComponent(
                      item.mr_id
                    )}`
                  }
                  className="flex items-center justify-between gap-2 px-4 py-2.5 text-xs transition hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1">
                      <p className="truncate font-mono font-semibold text-slate-900">
                        {item.mr_id}
                      </p>
                      {item.is_approver_unassigned && (
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-800">
                          NO APPROVER
                        </span>
                      )}
                      {item.is_stalled && (
                        <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[9px] font-bold text-rose-700">
                          SLA BREACH
                        </span>
                      )}
                    </div>
                    <p className="truncate text-[11px] text-slate-500">
                      {item.project_name || item.project_id} · Req: {item.requester}
                    </p>
                    <p className="truncate text-[10px] text-slate-400">
                      {item.approver_role}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums ${
                      item.is_stalled
                        ? "bg-rose-50 text-rose-700 ring-1 ring-rose-200"
                        : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                    }`}
                  >
                    {item.aging_label ||
                      (item.aging_days != null
                        ? item.aging_days > 0
                          ? `${item.aging_days} hari`
                          : `${item.aging_hours ?? 0} jam`
                        : "Baru")}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>

      {/* BLOK 2: Spend Donut + Pipeline Operasional */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Spend by Project</h2>
              <p className="text-xs text-slate-500">
                Distribusi PO tercatat · Rasio MR selesai {mrCompletionRate.toFixed(1)}%
              </p>
            </div>
            {data?.generatedAt && (
              <span className="text-[11px] text-slate-400">
                Sync: {new Date(data.generatedAt).toLocaleTimeString("id-ID")}
              </span>
            )}
          </div>
          <ProjectDonut
            rows={spendByProject}
            totalSpend={kpis?.totalPoSpend ?? 0}
            accentBar={palette.bar}
          />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Procurement Pipeline</h2>
            <Link
              href="/dashboard/purchasing/invoices"
              className="text-xs font-semibold text-slate-600 hover:underline"
            >
              View all →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {pipelineRows.map((row) => {
              const Icon = row.Icon;
              return (
                <Link
                  key={row.label}
                  href={row.href}
                  className={`flex items-center justify-between rounded-lg px-2 py-2.5 text-xs transition ${palette.ring}`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-slate-500" />
                    <div>
                      <p className="font-semibold text-slate-800">{row.label}</p>
                      <p className="text-[10px] text-slate-400">{row.sub}</p>
                    </div>
                  </div>
                  <span className="font-mono font-bold tabular-nums text-slate-900">
                    {row.val}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Exception Queue Banner */}
      {(anomalyPo.length > 0 || mismatchInv.length > 0) && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-rose-800">
              <AlertTriangle className="h-4 w-4 text-rose-600" />
              Exception Queue ({anomalyPo.length + mismatchInv.length} item perlu tindakan)
            </div>
            <Link
              href="/dashboard/purchasing/invoices"
              className="text-xs font-semibold text-rose-700 underline"
            >
              Buka antrean penuh
            </Link>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {anomalyPo.slice(0, 3).map((p) => (
              <div
                key={p.no_po}
                className="flex items-center justify-between rounded-xl bg-white px-3 py-2 text-xs ring-1 ring-rose-200/80"
              >
                <span className="font-mono font-semibold text-slate-900">{p.no_po}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${toneBadge(
                    "ANOMALY"
                  )}`}
                >
                  PO Rp0
                </span>
              </div>
            ))}
            {mismatchInv.slice(0, 3).map((inv) => (
              <div
                key={inv.invoice_id}
                className="flex items-center justify-between rounded-xl bg-white px-3 py-2 text-xs ring-1 ring-rose-200/80"
              >
                <span className="font-mono font-semibold text-slate-900">
                  {inv.no_invoice}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${toneBadge(
                    "MISMATCH"
                  )}`}
                >
                  MISMATCH
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BLOK 3: 3-Column Bottom Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <h2 className="text-sm font-bold text-slate-900">Recent Purchase Orders</h2>
            <Link
              href="/dashboard/purchasing/po"
              className="text-xs font-semibold text-slate-600 hover:underline"
            >
              View all →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {poList.slice(0, 5).map((p) => (
              <div
                key={p.no_po}
                className="flex items-center justify-between gap-2 px-4 py-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-mono font-semibold text-slate-900">
                    {p.no_po}
                  </p>
                  <p className="truncate text-slate-500">{p.vendor_name}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-mono font-semibold tabular-nums text-slate-900">
                    {fmtRp(p.total_po)}
                  </p>
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${toneBadge(
                      p.status_terima
                    )}`}
                  >
                    {p.status_terima}
                  </span>
                </div>
              </div>
            ))}
            {poList.length === 0 && (
              <p className="p-4 text-center text-xs text-slate-400">Belum ada PO.</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Top Vendors by Spend</h2>
            <Link
              href="/dashboard/purchasing/vendors"
              className="text-xs font-semibold text-slate-600 hover:underline"
            >
              View all →
            </Link>
          </div>
          <div className="space-y-3">
            {topVendors.slice(0, 5).map((v, i) => (
              <div key={v.vendor_id || v.vendor_name} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-medium text-slate-800">
                    {i + 1}. {v.vendor_name}
                  </span>
                  <span className="shrink-0 font-mono font-semibold tabular-nums text-slate-900">
                    {fmtRp(v.spend)}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${palette.bar}`}
                    style={{
                      width: `${Math.round(((v.spend || 0) / maxVendorSpend) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
            {topVendors.length === 0 && (
              <p className="text-xs text-slate-400">Belum ada data vendor.</p>
            )}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <h2 className="text-sm font-bold text-slate-900">Open Deliveries</h2>
            <Link
              href="/dashboard/logistik?view=monitoring"
              className="text-xs font-semibold text-slate-600 hover:underline"
            >
              View all →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {openDeliveries.map((p) => (
              <div
                key={p.no_po}
                className="flex items-center justify-between gap-2 px-4 py-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900">
                    {p.project_name || p.project_id || p.no_po}
                  </p>
                  <p className="truncate font-mono text-[11px] text-slate-500">
                    {p.no_po} · {p.vendor_name}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${toneBadge(
                    p.status_terima
                  )}`}
                >
                  {p.status_terima}
                </span>
              </div>
            ))}
            {openDeliveries.length === 0 && (
              <p className="p-4 text-center text-xs text-emerald-700">
                Semua PO issued sudah selesai GR.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Tabel Detail MR per Proyek / PO / Invoices */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: "ALL", label: "Semua Ringkasan" },
            { id: "MR", label: `MR per Proyek (${mrItems.length})` },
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

        {(activeTab === "ALL" || activeTab === "MR") && (
          <ProcurementTable items={mrItems} />
        )}

        {(activeTab === "ALL" || activeTab === "PO_GR") && (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <div className="flex items-center gap-2">
                <PackageCheck className="h-4 w-4 text-slate-700" />
                <h2 className="text-sm font-bold text-slate-900">PO &amp; GR Monitoring</h2>
              </div>
              <Link
                href="/dashboard/logistik?view=gr"
                className="text-xs font-semibold text-slate-600 hover:underline"
              >
                Input GR
              </Link>
            </div>
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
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
                {poList.map((p) => (
                  <tr key={p.no_po} className="hover:bg-slate-50/70">
                    <td className="px-4 py-2.5 text-xs">
                      <div className="font-mono font-semibold text-slate-900">
                        {p.no_po}
                      </div>
                      <div className="text-slate-500">{p.mr_id || "—"}</div>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-slate-700">
                      {p.project_name || p.project_id || "—"}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-slate-700">
                      {p.vendor_name}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-xs font-semibold tabular-nums text-slate-900">
                      {fmtRp(p.total_po)}
                    </td>
                    <td className="px-4 py-2.5 text-xs">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${toneBadge(
                          p.status_terima
                        )}`}
                      >
                        {p.status_terima}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {(activeTab === "ALL" || activeTab === "INVOICE") && (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <h2 className="text-sm font-bold text-slate-900">
                Invoice Verification (3-Way Match)
              </h2>
              <Link
                href="/dashboard/purchasing/invoices"
                className="text-xs font-semibold text-slate-600 hover:underline"
              >
                Kelola AP Handoff
              </Link>
            </div>
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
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
                {invoices.map((inv) => (
                  <tr
                    key={inv.invoice_id || inv.no_invoice}
                    className="hover:bg-slate-50/70"
                  >
                    <td className="px-4 py-2.5 font-mono text-xs font-semibold text-slate-900">
                      {inv.no_invoice}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs text-slate-700">
                      {inv.no_po}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-slate-700">
                      {inv.vendor_name}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-xs font-semibold tabular-nums text-slate-900">
                      {fmtRp(inv.nilai_invoice)}
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${toneBadge(
                          inv.status_3way
                        )}`}
                      >
                        {inv.status_3way}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
