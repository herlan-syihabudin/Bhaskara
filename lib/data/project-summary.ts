// lib/data/project-summary.ts
import { google } from "googleapis";
import { unstable_cache } from "next/cache";
import { statusFromBudget } from "@/lib/engine/budget";
import type { ProjectSummary } from "@/lib/types/project";

function parseSheetNumber(v: unknown): number {
  if (typeof v === "number") return Number.isFinite(v) ? v : 0;
  if (typeof v !== "string") return 0;
  const cleaned = v
    .replace(/^Rp\s*/i, "")
    .replace(/\s/g, "")
    .replace(/\./g, "")
    .replace(",", ".");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env: ${name}`);
  return v;
}

async function getSheets() {
  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: requireEnv("GS_CLIENT_EMAIL"),
      private_key: requireEnv("GS_PRIVATE_KEY").replace(/\\n/g, "\n"),
    },
    scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
  });
  return google.sheets({ version: "v4", auth });
}

async function fetchProjectSummary(): Promise<ProjectSummary[]> {
  const sheets = await getSheets();
  const SHEET_ID = requireEnv("GS_SHEET_ID");

  const [projectRes, mrRes] = await Promise.all([
    sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: "'Master proyek'!A:E",
    }),
    sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: "MATERIAL_REQUEST!A:G",
    }),
  ]);

  const projectRows = projectRes.data.values ?? [];
  const mrRows = mrRes.data.values ?? [];

  type MaterialRow = { projectId: string; biaya: number; status: string };
  const materials: MaterialRow[] = mrRows.slice(1).map((r) => ({
    projectId: String(r[1] ?? "").trim(),
    biaya: parseSheetNumber(r[5]),
    status: String(r[6] ?? "").trim().toUpperCase(),
  })).filter((m) => m.projectId !== "");

  const summaries: ProjectSummary[] = projectRows.slice(1)
    .filter((r) => r[0] != null && String(r[0]).trim() !== "")
    .map((row) => {
      const project_id = String(row[0]).trim();
      const project_name = String(row[1] ?? "").trim() || "(Tanpa nama)";
      const nilaiKontrak = parseSheetNumber(row[3]);

      const biayaReal = materials
        .filter((m) => m.projectId === project_id && m.status === "RECEIVED")
        .reduce((sum, m) => sum + m.biaya, 0);

      const sisaBudget = nilaiKontrak - biayaReal;

      return {
        project_id,
        project_name,
        nilaiKontrak,
        biayaReal,
        sisaBudget,
        statusBudget: statusFromBudget(nilaiKontrak, biayaReal),
      };
    });

  return summaries;
}

export const getProjectSummary = unstable_cache(
  fetchProjectSummary,
  ["project-summary"],
  { revalidate: 60 }
);
