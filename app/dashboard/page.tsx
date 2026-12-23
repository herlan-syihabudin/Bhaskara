import Link from "next/link";
import { headers } from "next/headers";
import {
  AlertTriangle,
  ArrowUpRight,
  Briefcase,
  ClipboardCheck,
  Receipt,
  Sparkles,
  TrendingUp,
  Wallet,
} from "lucide-react";
import KpiCard from "@/components/dashboard/KpiCard";
import ProjectTable from "@/components/dashboard/ProjectTable";
import type { BudgetStatus, ProjectSummary } from "@/lib/types/project";

export const dynamic = "force-dynamic";

async function getProjectSummary(): Promise<{
  projects: ProjectSummary[];
  error: string | null;
}> {
  try {
    const h = await headers();
    const host = h.get("host");
    if (!host) {
      return { projects: [], error: "Host header tidak ditemukan." };
    }

    const forwardedProto = h.get("x-forwarded-proto")?.split(",")[0]?.trim();
    const protocol =
      forwardedProto ||
      (process.env.NODE_ENV === "development" ? "http" : "https");
    const cookie = h.get("cookie") ?? "";

    const res = await fetch(`${protocol}://${host}/api/project-summary`, {
      cache: "no-store",
      headers: cookie ? { cookie } : undefined,
    });

    if (!res.ok) {
      return {
        projects: [],
        error: `Gagal memuat /api/project-summary (HTTP ${res.status}).`,
      };
    }

    const data = await res.json();
    const projects = Array.isArray(data) ? data : [];
    return { projects, error: null };
  } catch (err) {
    return {
      projects: [],
      error:
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menghubungi API proyek.",
    };
  }
}

export default async function DashboardHomePage() {
  const { projects, error } = await getProjectSummary();

  const totalProyek = projects.length;
  const totalKontrak = projects.reduce(
    (sum, p) => sum + (Number(p.nilaiKontrak) || 0),
    0
  );
  const totalBiaya = projects.reduce(
    (sum, p) => sum + (Number(p.biayaReal) || 0),
    0
  );
  const totalSisa = projects.reduce(
    (sum, p) => sum + (Number(p.sisaBudget) || 0),
    0
  );

  const burnRate = totalKontrak > 0 ? (totalBiaya / totalKontrak) * 100 : 0;

  const amanCount = projects.filter(
    (p) => String(p.statusBudget).toUpperCase() === "AMAN"
  ).length;
  const warningCount = projects.filter(
    (p) => String(p.statusBudget).toUpperCase() === "WARNING"
  ).length;
  const bahayaCount = projects.filter(
    (p) => String(p.statusBudget).toUpperCase() === "BAHAYA"
  ).length;

  const status: BudgetStatus =
    bahayaCount > 0 ? "BAHAYA" : warningCount > 0 ? "WARNING" : "AMAN";

  const quickLinks = [
    {
      href: "/dashboard/marketing",
      label: "1. Marketing & CRM",
      desc: "Lead, Tender & Quotation",
    },
    {
      href: "/dashboard/estimator",
      label: "2. Estimator (BOQ/RAB/RAP)",
      desc: "Harga & Engineering",
    },
    {
      href: "/dashboard/pm",
      label: "3. Project Management",
      desc: "Site Ops, K3L & Doc Control",
    },
    {
      href: "/dashboard/purchasing",
      label: "4. Procurement & Supply Chain",
      desc: "PO, Warehouse & Logistics",
    },
    {
      href: "/dashboard/finance",
      label: "5. Finance, Accounting & Tax",
      desc: "Kas, AR/AP, SAK EP & Coretax",
    },
    {
      href: "/dashboard/payroll",
      label: "6. HR & Payroll",
      desc: "Karyawan, Absensi & Gaji",
    },
  ];

  return (
    <section className="space-y-6">
      {/* Executive Top Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
            Executive Command Center
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Ringkasan kontrak, realisasi biaya, dan kesehatan anggaran PT Bhaskara Buana Mulya.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard/approvals"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ClipboardCheck className="h-3.5 w-3.5" />
            Antrean Approval
          </Link>
          <Link
            href="/dashboard/finance"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            <Wallet className="h-3.5 w-3.5" />
            Buka Finance
          </Link>
        </div>
      </div>

      {/* API Error Banner (jika fetch gagal) */}
      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="font-semibold">Data proyek belum bisa dimuat</p>
            <p className="mt-0.5 text-xs text-rose-700">{error}</p>
          </div>
        </div>
      )}

      {/* Auto Alert Banner */}
      {!error && (bahayaCount > 0 || warningCount > 0) && (
        <div
          className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center ${
            bahayaCount > 0
              ? "border-rose-200 bg-rose-50 text-rose-900"
              : "border-amber-200 bg-amber-50 text-amber-900"
          }`}
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className={`mt-0.5 h-5 w-5 shrink-0 ${
                bahayaCount > 0 ? "text-rose-600" : "text-amber-600"
              }`}
            />
            <div className="text-xs sm:text-sm">
              <p className="font-semibold">
                Perhatian Anggaran: {bahayaCount} proyek BAHAYA &amp;{" "}
                {warningCount} proyek WARNING
              </p>
              <p className="mt-0.5 opacity-80">
                Segera tinjau realisasi PO dan opname subkon pada tabel di bawah sebelum menyetujui pengeluaran tambahan.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/pm"
            className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold shadow-sm ring-1 ring-black/10 hover:bg-slate-50"
          >
            Tinjau Proyek
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <KpiCard
          title="Total Proyek"
          value={error ? "—" : totalProyek}
          type="text"
          sublabel={
            error
              ? "Menunggu data API"
              : `${amanCount} Aman · ${warningCount} Warning · ${bahayaCount} Bahaya`
          }
          icon={<Briefcase className="h-4 w-4" />}
          accent="indigo"
        />
        <KpiCard
          title="Total Kontrak"
          value={totalKontrak}
          icon={<TrendingUp className="h-4 w-4" />}
          accent="slate"
        />
        <KpiCard
          title="Total Biaya"
          value={totalBiaya}
          accent={burnRate > 95 ? "rose" : burnRate >= 75 ? "amber" : "slate"}
        />
        <KpiCard
          title="Total Sisa"
          value={totalSisa}
          accent={totalSisa < 0 ? "rose" : "emerald"}
        />
        <KpiCard
          title="Status"
          type="status"
          statusValue={status}
          sublabel={`Serapan biaya ${burnRate.toFixed(1)}% dari kontrak`}
        />
      </div>

      {/* Portfolio Health Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Rasio Serapan Portofolio
            </h2>
            <p className="text-xs text-slate-500">
              Perbandingan total realisasi biaya terhadap total nilai kontrak aktif
            </p>
          </div>
          <span className="text-sm font-bold text-slate-900 tabular-nums">
            {burnRate.toFixed(1)}% terpakai
          </span>
        </div>

        <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all ${
              burnRate > 95
                ? "bg-rose-500"
                : burnRate >= 75
                ? "bg-amber-500"
                : "bg-emerald-500"
            }`}
            style={{ width: `${Math.min(Math.max(burnRate, 0), 100)}%` }}
          />
        </div>

        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Aman (&lt;75%): <strong>{amanCount}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            Warning (75–95%): <strong>{warningCount}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-500" />
            Bahaya (&gt;95%): <strong>{bahayaCount}</strong>
          </span>
        </div>
      </div>

      {/* Main Table */}
      <ProjectTable projects={projects} />

      {/* Bottom Control Strip */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Alur Terintegrasi */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Alur Terintegrasi Bhaskara (Hulu → Hilir)
              </h2>
              <p className="text-xs text-slate-500">
                Terhubung lewat 4 kode kunci: Kode Proyek, Kode Vendor, No. PO/Voucher, dan COA
              </p>
            </div>
            <Link
              href="/dashboard/ai"
              className="hidden items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 sm:inline-flex"
            >
              <Sparkles className="h-3 w-3" />
              Tanya AI
            </Link>
          </div>

          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 md:grid-cols-3">
            {quickLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex flex-col rounded-xl border border-slate-200 bg-slate-50/70 p-3 transition hover:border-slate-300 hover:bg-white"
              >
                <span className="flex items-center justify-between text-xs font-semibold text-slate-900">
                  {item.label}
                  <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 transition group-hover:text-slate-900" />
                </span>
                <span className="mt-1 text-[11px] text-slate-500">
                  {item.desc}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Checklist Kepatuhan */}
        <div className="rounded-2xl border border-slate-200 bg-slate-900 p-5 text-white shadow-sm">
          <div className="flex items-center gap-2 text-indigo-300">
            <Receipt className="h-4 w-4" />
            <span className="text-[11px] font-semibold uppercase tracking-wider">
              Kontrol Pajak &amp; Regulasi
            </span>
          </div>
          <ul className="mt-3 space-y-2.5 text-xs text-slate-200">
            <li className="border-b border-white/10 pb-2">
              <strong className="text-white">Coretax PPh 21 &amp; Unifikasi:</strong>{" "}
              setor tgl 15, lapor tgl 20 bulan berikutnya.
            </li>
            <li className="border-b border-white/10 pb-2">
              <strong className="text-white">e-Faktur &amp; SPT PPN:</strong>{" "}
              unggah faktur tgl 20, setor/lapor akhir bulan berikutnya.
            </li>
            <li>
              <strong className="text-white">PPh Final PP 9/2022:</strong> 1,75%
              (kecil SBU), 2,65% (non-kecil SBU), 4% (tanpa SBU).
            </li>
          </ul>
          <Link
            href="/dashboard/tax"
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-300 hover:text-white"
          >
            Buka Tracker Coretax
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
