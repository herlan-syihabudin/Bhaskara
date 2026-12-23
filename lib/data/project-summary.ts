// lib/data/project-summary.ts
import type { ProjectSummary } from "@/lib/types/project";

export async function getProjectSummary(): Promise<ProjectSummary[]> {
  // Opsi A: query DB/engine langsung (rekomendasi)
  // return await db.projectSummary.findMany();

  // Opsi B: kalau masih butuh API route, panggil logic-nya langsung,
  // bukan fetch HTTP ke diri sendiri
  throw new Error("Not implemented — pilih sumber data");
}
