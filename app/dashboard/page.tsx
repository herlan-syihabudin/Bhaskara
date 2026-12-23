// app/dashboard/page.tsx
import KpiCard from "@/components/dashboard/KpiCard";
import ProjectTable from "@/components/dashboard/ProjectTable";
import { getProjectSummary } from "@/lib/data/project-summary";
import { toNumber } from "@/lib/format";
import type { BudgetStatus } from "@/lib/engine/budget";
import type { ProjectSummary } from "@/lib/types/project";

const ATTENTION: BudgetStatus[] = ["BAHAYA", "WARNING"];

export default async function DashboardHomePage() {
  let projects: ProjectSummary[] = [];
  try {
    projects = await getProjectSummary();
  } catch {
    return <ErrorState />; // atau throw ke error.tsx
  }

  const totalProyek = projects.length;
  const totalKontrak = projects.reduce((s, p) => s + toNumber(p.nilaiKontrak), 0);
  const totalBiaya = projects.reduce((s, p) => s + toNumber(p.biayaReal), 0);
  const totalSisa = projects.reduce((s, p) => s + toNumber(p.sisaBudget), 0);

  const attentionCount = projects.filter((p) =>
    ATTENTION.includes(p.statusBudget)
  ).length;

  const status: BudgetStatus = projects.some((p) => p.statusBudget === "BAHAYA")
    ? "BAHAYA"
    : projects.some((p) => p.statusBudget === "WARNING")
    ? "WARNING"
    : "AMAN";

  return (
    <section className="space-y-8">
      {/* ... title ... */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <KpiCard
          title="Total Proyek"
          value={totalProyek}
          type="count"
          subtitle={
            attentionCount > 0
              ? `${attentionCount} perlu perhatian`
              : "Semua aman"
          }
          accent="blue"
        />
        <KpiCard title="Total Kontrak" value={totalKontrak} type="money" subtitle="Akumulasi nilai kontrak" accent="green" />
        <KpiCard title="Total Biaya" value={totalBiaya} type="money" subtitle="Realisasi biaya proyek" accent="amber" />
        <KpiCard
          title="Sisa Anggaran"
          value={totalSisa}
          type="money"
          subtitle="Akumulasi sisa budget"
          accent={totalSisa < 0 ? "red" : "blue"}
        />
        <KpiCard
          title="Status Anggaran"
          type="status"
          statusValue={status}
          subtitle="Status anggaran keseluruhan"
          accent={status === "BAHAYA" ? "red" : status === "WARNING" ? "amber" : "green"}
        />
      </div>

      <ProjectTable projects={projects} />
      {/* ... footer ... */}
    </section>
  );
}
