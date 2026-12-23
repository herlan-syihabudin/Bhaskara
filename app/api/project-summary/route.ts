// app/api/project-summary/route.ts
export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { getProjectSummary } from "@/lib/data/project-summary";

export async function GET() {
  try {
    const data = await getProjectSummary();
    return NextResponse.json(data);
  } catch (err) {
    console.error("PROJECT SUMMARY ERROR:", err instanceof Error ? err.message : err);
    return NextResponse.json(
      { error: "Failed load project summary" },
      { status: 500 }
    );
  }
}
