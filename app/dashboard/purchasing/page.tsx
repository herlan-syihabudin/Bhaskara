import Link from "next/link";
import { headers } from "next/headers";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileCheck2,
  FileSpreadsheet,
  Package,
  ShoppingCart,
  Truck,
  Warehouse,
} from "lucide-react";
import KpiCard from "@/components/dashboard/KpiCard";
import ProcurementTable from "@/components/dashboard/purchasing/ProcurementTable";
import type { PurchasingSummary } from "@/lib/types/purchasing";

export const dynamic = "force-dynamic";

async function getPurchasingData(): Promise<{
  data: PurchasingSummary[];
  error: string | null;
}> {
  try {
    const h = await headers();
    const host = h.get("host");
    if (!host) {
      return { data: [], error: "Host header tidak ditemukan." };
    }

    const forwardedProto = h.get("x-forwarded-proto")?.split(",")[0]?.trim();
    const protocol =
      forwardedProto ||
      (process.env.NODE_ENV === "development" ? "http" : "https");
    const cookie = h.get("cookie") ?? "";

    const res = await fetch(`${protocol}://${host}/api/purchasing`, {
      cache: "no-store",
      headers: cookie ? { cookie } : undefined,
    });

    if (!res.ok) {
      return {
        data: [],
        error: `Gagal memuat /api/purchasing (HTTP ${res.status}).`,
      };
    }

    const json = await res.json();
    return { data: Array.isArray(json) ? json : [], error: null };
  } catch (err) {
    return {
      data: [],
      error:
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menghubungi API purchasing.",
    };
  }
}

function isDone(status: string | undefined) {
  const s = String(status || "").trim().toUpperCase();
  return s === "DONE" || s === "SELESAI" || s === "CLOSED";
}

export default async function PurchasingPage() {
  const { data, error } = await getPurchasingData();

  const totalProyek = data.length;
  const totalItem = data.reduce(
    (sum, row) => sum + (Number(row.jumlahItem) || 0),
    0
  );
  const doneCount = data.filter((row) => isDone(row.status)).length;
  const openCount = totalProyek - doneCount;
  const completionRate = totalProyek > 0 ? (doneCount / totalProyek) * 100 : 0;

  const pipelineSteps = [
    {
      title: "1. MR / PR",
      desc: "Permintaan material dari proyek",
      status: "Aktif",
      tone: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
      Icon: ClipboardList,
    },
    {
      title: "2. RFQ & Vendor",
      desc: "Pembanding harga & Kode Vendor",
      status: "Tahap Lanjut",
      tone: "bg-slate-100 text-slate-600",
      Icon: FileSpreadsheet,
    },
    {
      title: "3. PO / SPK",
      desc: "No. PO, harga & kontrol sisa RAP",
      status: "Tahap Lanjut",
      tone: "bg-slate-100 text-slate-600",
      Icon: ShoppingCart,
    },
    {
      title: "4. Surat Jalan (GR)",
      desc: "Penerimaan Partial / Full di Warehouse",
      status: "Tahap 4",
      tone: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200",
      Icon: Warehouse,
    },
    {
      title: "5. 3-Way Matching",
      desc: "PO + SJ/Opname + Invoice → AP",
      status: "Integrasi AP",
      tone: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
      Icon: FileCheck2,
    },
  ];

  return (
    <section className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
            Supply Chain · Procurement
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Procurement Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Daftar permintaan material (MR/PR) proyek serta kesiapan alur PO, penerimaan barang, dan kontrol Finance AP.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard/pm"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Project Management
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/dashboard/logistik"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            <Truck className="h-3.5 w-3.5" />
            Buka Logistics
          </Link>
        </div>
      </div>

      {/* API Error Banner */}
      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="font-semibold">Data procurement belum bisa dimuat</p>
            <p className="mt-0.5 text-xs text-rose-700">{error}</p>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Total Proyek"
          value={error ? "—" : totalProyek}
          type="text"
          sublabel={
            error
              ? "Menunggu data API"
              : `${doneCount} selesai · ${openCount} berjalan`
          }
          icon={<ShoppingCart className="h-4 w-4" />}
          accent="indigo"
        />
        <KpiCard
          title="Total Item MR"
          value={error ? "—" : totalItem}
          type={error ? "text" : "number"}
          sublabel="Akumulasi item diminta proyek"
          icon={<Package className="h-4 w-4" />}
          accent="slate"
        />
        <KpiCard
          title="Proyek Selesai"
          value={error ? "—" : doneCount}
          type={error ? "text" : "number"}
          sublabel={
            error
              ? "Menunggu data API"
              : `${completionRate.toFixed(1)}% dari total antrean`
          }
          icon={<CheckCircle2 className="h-4 w-4" />}
          accent="emerald"
        />
        <KpiCard
          title="Belum Selesai"
          value={error ? "—" : openCount}
          type={error ? "text" : "number"}
          sublabel={
            error
              ? "Menunggu data API"
              : openCount > 0
              ? "Perlu tindak lanjut PO / pengiriman"
              : "Semua permintaan berstatus DONE"
          }
          icon={<Clock className="h-4 w-4" />}
          accent={openCount > 0 ? "amber" : "emerald"}
        />
      </div>

      {/* Progress Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Progres Penyelesaian Material Request
            </h2>
            <p className="text-xs text-slate-500">
              Rasio proyek berstatus DONE terhadap seluruh proyek yang memiliki permintaan material
            </p>
          </div>
          <span className="text-sm font-bold text-slate-900 tabular-nums">
            {completionRate.toFixed(1)}% selesai
          </span>
        </div>

        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all ${
              completionRate >= 80
                ? "bg-emerald-500"
                : completionRate >= 40
                ? "bg-amber-500"
                : "bg-indigo-600"
            }`}
            style={{
              width: `${Math.min(Math.max(completionRate, 0), 100)}%`,
            }}
          />
        </div>
      </div>

      {/* Interactive Table */}
      <ProcurementTable items={data} />

      {/* Procurement Flow Readiness */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Arsitektur Alur Procurement BBM
            </h2>
            <p className="text-xs text-slate-500">
              Tahap aktif saat ini baru MR/PR dari <code>/api/purchasing</code>; tahap berikutnya mengunci Kode Vendor, No. PO, dan Surat Jalan untuk kontrol 3-way matching.
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {pipelineSteps.map((step) => (
            <div
              key={step.title}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <step.Icon className="h-4 w-4 shrink-0 text-slate-700" />
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${step.tone}`}
                >
                  {step.status}
                </span>
              </div>
              <p className="mt-2.5 text-xs font-semibold text-slate-900">
                {step.title}
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
