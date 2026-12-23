import Link from "next/link";
import StatusBadge from "@/components/dashboard/StatusBadge";
import type { ProjectSummary } from "@/lib/types/project";

function formatIDR(value: number | string | null | undefined) {
  const n = Number(value) || 0;
  const sign = n < 0 ? "-" : "";
  return `${sign}Rp ${Math.abs(n).toLocaleString("id-ID")}`;
}

export default function ProjectTable({
  projects,
}: {
  projects: ProjectSummary[];
}) {
  return (
    <div className="card p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Daftar Proyek
      </h3>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="text-left text-gray-500 border-b">
              <th className="pb-2 pr-4">Proyek</th>
              <th className="pb-2 px-3 text-right">Nilai Kontrak</th>
              <th className="pb-2 px-3 text-right">Biaya Real</th>
              <th className="pb-2 px-3 text-right">Sisa</th>
              <th className="pb-2 pl-3 text-center">Status</th>
            </tr>
          </thead>

          <tbody>
            {projects.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-gray-500">
                  Belum ada data proyek.
                </td>
              </tr>
            ) : (
              projects.map((p) => (
                <tr key={p.project_id} className="border-b last:border-0">
                  <td className="py-3 pr-4 font-medium">
                    <Link
                      href={`/dashboard/projects/${p.project_id}`}
                      className="text-blue-600 hover:underline"
                    >
                      {p.project_name}
                    </Link>
                  </td>

                  <td className="py-3 px-3 text-right tabular-nums whitespace-nowrap">
                    {formatIDR(p.nilaiKontrak)}
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums whitespace-nowrap">
                    {formatIDR(p.biayaReal)}
                  </td>
                  <td
                    className={`py-3 px-3 text-right tabular-nums whitespace-nowrap ${
                      (Number(p.sisaBudget) || 0) < 0 ? "text-red-600 font-medium" : ""
                    }`}
                  >
                    {formatIDR(p.sisaBudget)}
                  </td>

                  <td className="py-3 pl-3 text-center">
                    <StatusBadge status={p.statusBudget} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
