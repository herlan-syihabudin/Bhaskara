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
  FileText,
  Filter,
  PackageCheck,
  Plus,
  RefreshCw,
  Truck,
} from "lucide-react";

type PoItem = {
  no_po: string;
  mr_id: string;
  project_id: string;
  vendor_id: string;
  vendor_name: string;
  qty_po?: number;
  total_po: number;
  status_po?: string;
  status_terima: string;
};

type InvoiceItem = {
  invoice_id: string;
  no_invoice: string;
  no_po: string;
  project_id: string;
  vendor_name: string;
  nilai_invoice: number;
  total_po: number;
  status_3way: string;
  catatan_selisih: string;
};

type OverviewResponse = {
  poList?: PoItem[];
  invoices?: InvoiceItem[];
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

export default function PurchasingDashboardPage() {
  const [poList, setPoList] = useState<PoItem[]>([]);
  const [invoices, setInvoices] = useState<InvoiceItem[]>([]);
  const [projectFilter, setProjectFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Menggunakan endpoint yang sudah live; bisa diganti /api/purchasing/overview saat siap
      const res = await fetch("/api/purchasing/invoices", { cache: "no-store" });
      const data: OverviewResponse & { error?: string } = await res.json();
      if (!res.ok) throw new Error(data?.error || "Gagal memuat dashboard procurement");
      setPoList(Array.isArray(data.poList) ? data.poList : []);
      setInvoices(Array.isArray(data.invoices) ? data.invoices : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const projects = useMemo(() => {
    const set = new Set<string>();
    poList.forEach((p) => p.project_id && set.add(p.project_id));
    invoices.forEach((i) => i.project_id && set.add(i.project_id));
    return ["ALL", ...Array.from(set)];
  }, [poList, invoices]);

  const filteredPo = useMemo(() => {
    const q = search.trim().toLowerCase();
    return poList.filter((p) => {
      if (projectFilter !== "ALL" && p.project_id !== projectFilter) return false;
      if (!q) return true;
      return (
        p.no_po.toLowerCase().includes(q) ||
        p.vendor_name.toLowerCase().includes(q) ||
        p.project_id.toLowerCase().includes(q)
      );
    });
  }, [poList, projectFilter, search]);

  const filteredInv = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter((i) => {
      if (projectFilter !== "ALL" && i.project_id !== projectFilter) return false;
      if (!q) return true;
      return (
        i.no_invoice.toLowerCase().includes(q) ||
        i.no_po.toLowerCase().includes(q) ||
        i.vendor_name.toLowerCase().includes(q)
      );
    });
  }, [invoices, projectFilter, search]);

  const metrics = useMemo(() => {
    const totalPoSpend = filteredPo.reduce((acc, p) => acc + (p.total_po || 0), 0);
    const openGr = filteredPo.filter((p) => {
      const st = (p.status_terima || "").toUpperCase();
      return !st.includes("RECEIVED") && !st.includes("DITERIMA");
    }).length;
    const anomalyPo = filteredPo.filter((p) => (p.total_po || 0) <= 0);
    const mismatchInv = filteredInv.filter((i) => (i.status_3way || "").toUpperCase() === "MISMATCH");
    const readyApInv = filteredInv.filter((i) => (i.status_3way || "").toUpperCase() === "READY_AP");
    const matchedRate =
      filteredInv.length > 0
        ? Math.round(
            (filteredInv.filter((i) => ["MATCHED", "READY_AP"].includes((i.status_3way || "").toUpperCase()))
              .length /
              filteredInv.length) *
              100
          )
        : 0;

    return {
      totalPoSpend,
      openGr,
      anomalyPo,
      mismatchInv,
      readyApInv,
      matchedRate,
    };
  }, [filteredPo, filteredInv]);

  const topVendors = useMemo(() => {
    const map = new Map<string, { name: string; spend: number; count: number }>();
    for (const p of filteredPo) {
      const key = p.vendor_name || p.vendor_id || "Unknown";
      const cur = map.get(key) ?? { name: key, spend: 0, count: 0 };
      cur.spend += p.total_po || 0;
      cur.count += 1;
      map.set(key, cur);
    }
    return Array.from(map.values())
      .sort((a, b) => b.spend - a.spend)
      .slice(0, 5);
  }, [filteredPo]);

  const maxVendorSpend = Math.max(1, ...topVendors.map((v) => v.spend));

  return (
    <section className="space-y-6">
      {/* Header & Quick Actions */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-200">
            Supply Chain Command Center
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Procurement Dashboard
          </h1>
          <p className="text-sm text-slate-500">
            Pantau komitmen PO, status penerimaan barang, anomali 3-Way Match, dan antrean siap AP.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadOverview}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <Link
            href="/dashboard/purchasing/mr"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" /> Buat MR
          </Link>
          <Link
            href="/dashboard/purchasing/po"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <FileText className="h-3.5 w-3.5" /> Terbitkan PO
          </Link>
          <Link
            href="/dashboard/purchasing/invoices"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <BadgeCheck className="h-3.5 w-3.5" /> 3-Way Match
          </Link>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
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
          placeholder="Cari No. PO, Invoice, atau Vendor..."
          className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white sm:w-64"
        />
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Komitmen PO</span>
            <FileText className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {fmtRp(metrics.totalPoSpend)}
          </div>
          <div className="mt-1 text-xs text-slate-500">{filteredPo.length} PO tercatat</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>PO Belum Full GR</span>
            <Truck className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-slate-900">
            {metrics.openGr}
          </div>
          <Link
            href="/dashboard/logistik?view=monitoring"
            className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
          >
            Pantau pengiriman <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>3-Way Match Rate</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-slate-900">
            {metrics.matchedRate}%
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {metrics.mismatchInv.length} mismatch · {metrics.readyApInv.length} siap AP
          </div>
        </div>

        <div className="rounded-2xl border border-rose-200/80 bg-rose-50/40 p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-rose-700">
            <span>Butuh Perhatian</span>
            <AlertTriangle className="h-4 w-4 text-rose-600" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-rose-900">
            {metrics.anomalyPo.length + metrics.mismatchInv.length}
          </div>
          <div className="mt-1 text-xs text-rose-700">
            {metrics.anomalyPo.length} PO Rp0 · {metrics.mismatchInv.length} Inv selisih
          </div>
        </div>
      </div>

      {/* End-to-End Funnel */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Pipeline Operasional (Procure-to-Pay)</h2>
          <span className="text-xs text-slate-400">Live sync Google Sheets</span>
        </div>
        <div className="grid gap-2 sm:grid-cols-4">
          {[
            { label: "1. Material Request", val: "MR Active", href: "/dashboard/purchasing/mr", icon: ClipboardList },
            { label: "2. Purchase Order", val: `${filteredPo.length} PO`, href: "/dashboard/purchasing/po", icon: FileText },
            { label: "3. Goods Receipt", val: `${filteredPo.length - metrics.openGr}/${filteredPo.length} Done`, href: "/dashboard/logistik?view=gr", icon: PackageCheck },
            { label: "4. Ready for AP", val: `${metrics.readyApInv.length} Inv`, href: "/dashboard/purchasing/invoices", icon: Clock },
          ].map((step) => {
            const Icon = step.icon;
            return (
              <Link
                key={step.label}
                href={step.href}
                className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-3 transition hover:border-indigo-300 hover:bg-indigo-50/40"
              >
                <div>
                  <p className="text-[11px] font-medium text-slate-500">{step.label}</p>
                  <p className="mt-0.5 text-sm font-bold text-slate-900">{step.val}</p>
                </div>
                <Icon className="h-4 w-4 text-slate-500" />
              </Link>
            );
          })}
        </div>
      </div>

      {/* Exception Queue + Top Vendor Spend */}
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Exception & Anomaly Queue</h2>
              <p className="text-xs text-slate-500">Item yang perlu dicek sebelum tutup periode atau bayar vendor.</p>
            </div>
            <Link href="/dashboard/purchasing/invoices" className="text-xs font-semibold text-indigo-600 hover:underline">
              Buka antrean penuh
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {loading ? (
              <div className="p-6 text-center text-xs text-slate-400">Memuat antrean...</div>
            ) : metrics.anomalyPo.length === 0 && metrics.mismatchInv.length === 0 ? (
              <div className="p-6 text-center text-xs text-emerald-700">
                Tidak ada anomali PO Rp0 atau selisih Invoice pada filter aktif.
              </div>
            ) : (
              <>
                {metrics.anomalyPo.map((p) => (
                  <div key={p.no_po} className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                    <div>
                      <span className="font-mono font-semibold text-slate-900">{p.no_po}</span>
                      <span className="ml-2 text-slate-500">{p.vendor_name} · Total PO Rp0</span>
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
                {metrics.mismatchInv.map((i) => (
                  <div key={i.invoice_id} className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                    <div>
                      <span className="font-mono font-semibold text-slate-900">{i.no_invoice}</span>
                      <span className="ml-2 text-slate-500">{i.no_po} · {i.catatan_selisih}</span>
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
          <h2 className="text-sm font-bold text-slate-900">Top Vendor Spend</h2>
          <p className="text-xs text-slate-500">Akumulasi nilai PO berdasarkan filter aktif.</p>
          <div className="mt-4 space-y-3">
            {topVendors.length === 0 ? (
              <p className="text-xs text-slate-400">Belum ada data vendor.</p>
            ) : (
              topVendors.map((v) => (
                <div key={v.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="truncate font-medium text-slate-800">{v.name}</span>
                    <span className="font-mono font-semibold tabular-nums text-slate-900">
                      {fmtRp(v.spend)}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{ width: `${Math.round((v.spend / maxVendorSpend) * 100)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
