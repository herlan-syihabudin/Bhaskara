import KpiCard from "@/components/dashboard/KpiCard";
import ProjectTable from "@/components/dashboard/ProjectTable";
import type { BudgetStatus } from "@/lib/engine/budget";
import type { ProjectSummary } from "@/lib/types/project";
import { headers } from "next/headers";

async function getProjectSummary(): Promise<ProjectSummary[]> {
  const h = await headers();
  const host = h.get("host");

  if (!host) {
    throw new Error("Host header not found");
  }

  const protocol =
    process.env.NODE_ENV === "development" ? "http" : "https";

  const url = `${protocol}://${host}/api/project-summary`;
  const res = await fetch(url, { cache: "no-store" });

  if (!res.ok) {
    throw new Error("Failed to fetch project summary");
  }

  const data: unknown = await res.json();
  return Array.isArray(data) ? (data as ProjectSummary[]) : [];
}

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

  const attentionCount = projects.filter(
    (p) => p.statusBudget === "BAHAYA" || p.statusBudget === "WARNING"
  ).length;

  const status: BudgetStatus = projects.some((p) => p.statusBudget === "BAHAYA")
    ? "BAHAYA"
    : projects.some((p) => p.statusBudget === "WARNING")
    ? "WARNING"
    : "AMAN";

  return (
    <section className="space-y-8 lg:space-y-10">
      <h1 className="text-2xl font-semibold">Dashboard Overview</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 lg:gap-6">
        <KpiCard
          title="Total Proyek"
          value={totalProyek}
          type="count"
          subtitle={
            attentionCount > 0
              ? `${attentionCount} perlu perhatian`
              : "Semua aman"
          }
        />
        <KpiCard title="Total Kontrak" value={totalKontrak} type="money" />
        <KpiCard title="Total Biaya" value={totalBiaya} type="money" />
        <KpiCard title="Total Sisa" value={totalSisa} type="money" />
        <KpiCard title="Status" type="status" statusValue={status} />
      </div>

      <ProjectTable projects={projects} />
    </section>
  );
}
