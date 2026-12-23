
import KpiCard from "@/components/dashboard/KpiCard";
import ProjectTable from "@/components/dashboard/ProjectTable";
import { headers } from "next/headers";

import type { ProjectSummary } from "@/lib/types/project";
import type { BudgetStatus } from "@/lib/engine/budget";

/* ======================
   FETCH PROJECT SUMMARY
====================== */

async function getProjectSummary(): Promise<ProjectSummary[]> {
  const h = headers();
  const host = h.get("host");

  if (!host) {
    throw new Error("Host header not found");
  }

  const protocol =
    process.env.NODE_ENV === "development" ? "http" : "https";

  const url = `${protocol}://${host}/api/project-summary`;

  const res = await fetch(url, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Failed to fetch project summary");
  }

  return (await res.json()) as ProjectSummary[];
}

/* ======================
   DASHBOARD PAGE
====================== */

export default async function DashboardHomePage() {
  const projects = await getProjectSummary();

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

  const status: BudgetStatus =
    projects.some((p) => p.statusBudget === "BAHAYA")
      ? "BAHAYA"
      : projects.some((p) => p.statusBudget === "WARNING")
      ? "WARNING"
      : "AMAN";

  return (
    <section className="space-y-8">

      {/* PAGE TITLE */}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-emerald-700">
            BUSINESS OVERVIEW
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Dashboard Overview
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Ringkasan operasional dan keuangan perusahaan.
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs text-slate-500">
          Project Monitoring
        </div>
      </div>

      {/* KPI CARDS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">

        <KpiCard
          title="Total Proyek"
          value={totalProyek}
          type="count"
          subtitle="Seluruh proyek terdaftar"
          accent="blue"
        />

        <KpiCard
          title="Total Kontrak"
          value={totalKontrak}
          type="money"
          subtitle="Akumulasi nilai kontrak"
          accent="green"
        />

        <KpiCard
          title="Total Biaya"
          value={totalBiaya}
          type="money"
          subtitle="Realisasi biaya proyek"
          accent="amber"
        />

        <KpiCard
          title="Sisa Anggaran"
          value={totalSisa}
          type="money"
          subtitle="Akumulasi sisa budget"
          accent="blue"
        />

        <KpiCard
          title="Budget Status"
          type="status"
          statusValue={status}
          subtitle="Status anggaran keseluruhan"
          accent={
            status === "BAHAYA"
              ? "red"
              : status === "WARNING"
              ? "amber"
              : "green"
          }
        />

      </div>

      {/* PROJECT TABLE */}

      <ProjectTable projects={projects} />

      {/* FOOTER */}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-5">
        <p className="text-xs text-slate-400">
          BBM Enterprise Management System
        </p>

        <p className="text-xs text-slate-400">
          Internal Business Platform
        </p>
      </div>

    </section>
  );
}
