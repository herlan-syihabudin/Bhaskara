import { getSheets, SHEET_ID } from "@/lib/googleSheets";
import { normalizeBbmRole, type BbmRole } from "./rbac";
import type { SessionPayload } from "./session";

interface CachedUserStatus {
  active: boolean;
  role: BbmRole | null;
  checkedAt: number;
}

const CACHE_TTL_MS = 60 * 1000; // Re-verifikasi maksimal tiap 60 detik
const statusCache = new Map<string, CachedUserStatus>();

export function invalidateUserSessionCache(karyawanId: string) {
  statusCache.delete(karyawanId);
}

export async function verifySessionActiveInSheet(
  session: SessionPayload
): Promise<{ active: boolean; role: BbmRole | null }> {
  // Bootstrap admin dikendalikan lewat env flag AUTH_BOOTSTRAP_ENABLED
  if (session.sub === "BOOTSTRAP-ADMIN") {
    const enabled = String(process.env.AUTH_BOOTSTRAP_ENABLED ?? "false").toLowerCase() === "true";
    return { active: enabled, role: enabled ? "DIREKTUR" : null };
  }

  const now = Date.now();
  const cached = statusCache.get(session.sub);
  if (cached && now - cached.checkedAt < CACHE_TTL_MS) {
    return { active: cached.active, role: cached.role };
  }

  const sheets = getSheets();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID,
    range: "MASTER_KARYAWAN!A:L",
  });
  const rows = (res.data.values ?? []).slice(1);
  const row = rows.find((r) => String(r[0] ?? "").trim() === session.sub);

  if (!row) {
    statusCache.set(session.sub, { active: false, role: null, checkedAt: now });
    return { active: false, role: null };
  }

  const statusKerja = String(row[5] ?? "").trim().toUpperCase();
  const systemRole = normalizeBbmRole(row[10]);
  const authActive = String(row[11] ?? "").trim().toUpperCase() === "TRUE";
  const active = authActive && statusKerja === "AKTIF" && Boolean(systemRole);

  statusCache.set(session.sub, { active, role: systemRole, checkedAt: now });
  return { active, role: systemRole };
}
