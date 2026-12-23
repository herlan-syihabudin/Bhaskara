
import Link from "next/link";
import type { ProjectSummary } from "@/lib/types/project";

function formatIDR(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function getStatusStyle(status: string) {
  switch (status) {
    case "AMAN":
      return "bg-emerald-50 text-emerald-700 ring-emerald-600/20";
    case "WARNING":
      return "bg-amber-50 text-amber-700 ring-amber-600/20";
    case "BAHAYA":
      return "bg-red-50 text-red-700 ring-red-600/20";
    default:
      return "bg-slate-100 text-slate-600 ring-slate-500/20";
  }
}

export default function ProjectTable({
  projects,
}: {
  projects: ProjectSummary[];
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Project Overview
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Monitoring anggaran dan biaya proyek
          </p>
        </div>

        <Link
          href="/dashboard/projects"
          className="text-sm font-semibold text-emerald-700 transition hover:text-emerald-800"
        >
          Lihat semua →
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <p className="font-medium text-slate-700">
            Belum ada proyek
          </p>
          <p className="mt-1 text-sm text-slate-400">
            Data proyek akan ditampilkan setelah tersedia.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-6 py-4 text-left font-semibold">
                  Nama Proyek
                </th>
                <th className="px-6 py-4 text-right font-semibold">
                  Nilai Kontrak
                </th>
                <th className="px-6 py-4 text-right font-semibold">
                  Biaya Aktual
                </th>
                <th className="px-6 py-4 text-right font-semibold">
                  Sisa Anggaran
                </th>
                <th className="px-6 py-4 text-center font-semibold">
                  Status
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {projects.map((project) => (
                <tr
                  key={project.project_id}
                  className="transition hover:bg-slate-50/80"
                >
                  <td className="px-6 py-4">
                    <Link
                      href={`/dashboard/projects/${project.project_id}`}
                      className="font-semibold text-slate-800 hover:text-emerald-700"
                    >
                      {project.project_name}
                    </Link>
                  </td>

                  <td className="px-6 py-4 text-right tabular-nums text-slate-700">
                    {formatIDR(Number(project.nilaiKontrak) || 0)}
                  </td>

                  <td className="px-6 py-4 text-right tabular-nums text-slate-700">
                    {formatIDR(Number(project.biayaReal) || 0)}
                  </td>

                  <td className="px-6 py-4 text-right tabular-nums font-medium text-slate-800">
                    {formatIDR(Number(project.sisaBudget) || 0)}
                  </td>

                  <td className="px-6 py-4 text-center">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${getStatusStyle(
                        project.statusBudget
                      )}`}
                    >
                      {project.statusBudget}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
