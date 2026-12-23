import Link from "next/link";
import StatusBadge from "@/components/dashboard/StatusBadge";
import type { ProjectSummary } from "@/lib/types/project";
import { formatIDR, toNumber } from "@/lib/format";

export default function ProjectTable({
  projects,
}: {
  projects: ProjectSummary[];
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Ringkasan Proyek
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Monitoring anggaran dan biaya proyek
          </p>
        </div>

        {projects.length > 0 && (
          <Link
            href="/dashboard/projects"
            className="text-sm font-semibold text-emerald-700 transition-colors hover:text-emerald-800"
          >
            Lihat semua →
          </Link>
        )}
      </div>

      {projects.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <p className="font-medium text-slate-700">Belum ada proyek</p>
          <p className="mt-1 text-sm text-slate-400">
            Data proyek akan ditampilkan setelah tersedia.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-b-xl">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-6 py-4 text-left font-semibold">Nama Proyek</th>
                <th scope="col" className="px-6 py-4 text-right font-semibold">Nilai Kontrak</th>
                <th scope="col" className="px-6 py-4 text-right font-semibold">Biaya Aktual</th>
                <th scope="col" className="px-6 py-4 text-right font-semibold">Sisa Anggaran</th>
                <th scope="col" className="px-6 py-4 text-center font-semibold">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {projects.map((p) => {
                const sisa = toNumber(p.sisaBudget);
                return (
                  <tr key={p.project_id} className="transition-colors hover:bg-slate-50/80">
                    <td className="px-6 py-4 max-w-[280px]">
                      <Link
                        href={`/dashboard/projects/${p.project_id}`}
                        className="block truncate font-semibold text-slate-800 hover:text-emerald-700"
                        title={p.project_name}
                      >
                        {p.project_name}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-right tabular-nums text-slate-700">
                      {formatIDR(toNumber(p.nilaiKontrak))}
                    </td>
                    <td className="px-6 py-4 text-right tabular-nums text-slate-700">
                      {formatIDR(toNumber(p.biayaReal))}
                    </td>
                    <td className={`px-6 py-4 text-right tabular-nums font-medium ${
                      sisa < 0 ? "text-red-600" : "text-slate-800"
                    }`}>
                      {formatIDR(sisa)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <StatusBadge status={p.statusBudget} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
