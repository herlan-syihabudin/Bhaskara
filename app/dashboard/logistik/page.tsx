import Link from "next/link";
import { headers } from "next/headers";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  PackageCheck,
  ShoppingCart,
  Truck,
  Warehouse,
} from "lucide-react";
import KpiCard from "@/components/dashboard/KpiCard";

export const dynamic = "force-dynamic";

type LogistikSummaryItem = {
  project_id: string;
  project_name?: string;
  totalItem: number;
  status: string;
  lastUpdate?: string;
};

function safeStr(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

function normalizeStatus(status: unknown) {
  return safeStr(status).trim().toUpperCase() || "PENDING";
}

function classifyProjectStatus(statuses: string[]): string {
  const upper = statuses.map((s) => s.toUpperCase());
  if (upper.length === 0) return "PENDING";

  const isDone = (s: string) =>
    s.includes("RECEIVED") ||
    s.includes("DELIVERED") ||
    s.includes("DITERIMA") ||
    s.includes("DONE") ||
    s.includes("SELESAI");

  const isTransit = (s: string) =>
    s.includes("ON_DELIVERY") ||
    s.includes("ON DELIVERY") ||
    s.includes("PARTIAL") ||
    s.includes("ORDERED") ||
    s.includes("PO_ISSUED") ||
    s.includes("PO TERBIT") ||
    isDone(s);

  if (upper.every(isDone)) return "RECEIVED";
  if (upper.some(isTransit)) return "ON DELIVERY";
  return "PENDING";
}

async function getLogistikSummary(): Promise<{
  data: LogistikSummaryItem[];
  error: string | null;
}> {
  try {
    const h = await headers();
    const host = h.get("x-forwarded-host") || h.get("host");
    if (!host) {
      return { data: [], error: "Host header tidak ditemukan." };
    }

    const forwardedProto = h.get("x-forwarded-proto")?.split(",")[0]?.trim();
    const protocol =
      forwardedProto ||
      (process.env.NODE_ENV === "development" ? "http" : "https");
    const cookie = h.get("cookie") ?? "";

    const res = await fetch(`${protocol}://${host}/api/logistik`, {
      cache: "no-store",
      headers: cookie ? { cookie } : undefined,
    });

    if (!res.ok) {
      return {
        data: [],
        error: `Gagal memuat /api/logistik (HTTP ${res.status}).`,
      };
    }

    const json = await res.json();
    const projectMap = new Map<string, string>();

    if (json?.projects && typeof json.projects === "object") {
      for (const [k, v] of Object.entries(json.projects as Record<string, unknown>)) {
        const key = safeStr(k).trim().toLowerCase();
        const name = safeStr(v).trim();
        if (key && name) projectMap.set(key, name);
      }
    }

    if (Array.isArray(json)) {
      return { data: json, error: null };
    }

    const rawItems = Array.isArray(json?.items) ? json.items : [];
    const grouped = new Map<
      string,
      {
        project_id: string;
        project_name: string;
        statuses: string[];
        count: number;
        lastUpdate: string;
      }
    >();

    for (const r of rawItems) {
      const pid = safeStr(r?.project_id).trim();
      if (!pid) continue;
      const key = pid.toLowerCase();
      const entry = grouped.get(key) ?? {
        project_id: pid,
        project_name:
          safeStr(r?.project_name).trim() || projectMap.get(key) || "",
        statuses: [],
        count: 0,
        lastUpdate: "",
      };
      entry.count += 1;
      const st = safeStr(r?.status_terima || r?.status).trim();
      if (st) entry.statuses.push(st);
      const dt = safeStr(r?.tgl_terima || r?.tgl_kirim).trim();
      if (dt && (!entry.lastUpdate || dt > entry.lastUpdate)) {
        entry.lastUpdate = dt;
      }
      grouped.set(key, entry);
    }

    const summary: LogistikSummaryItem[] = Array.from(grouped.values())
      .map((v) => ({
        project_id: v.project_id,
        project_name: v.project_name,
        totalItem: v.count,
        status: classifyProjectStatus(v.statuses),
        lastUpdate: v.lastUpdate,
      }))
      .sort((a, b) =>
        (a.project_name || a.project_id).localeCompare(
          b.project_name || b.project_id,
          "id"
        )
      );

    return { data: summary, error: null };
  } catch (err) {
    return {
      data: [],
      error:
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menghubungi API logistik.",
    };
  }
}

function getStatusBadge(status: string) {
  if (status === "RECEIVED" || status === "DONE" || status === "SELESAI") {
    return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
  }
  if (
    status === "ON DELIVERY" ||
    status === "ON_DELIVERY" ||
    status === "PARTIAL"
  ) {
    return "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200";
  }
  return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
}

export default async function LogistikDashboardPage() {
  const { data, error } = await getLogistikSummary();

  const totalProyek = data.length;
  const totalItem = data.reduce(
    (sum, d) => sum + (Number(d.totalItem) || 0),
    0
  );
  const onDelivery = data.filter((d) => {
    const s = normalizeStatus(d.status);
    return s === "ON DELIVERY" || s === "ON_DELIVERY";
  }).length;
  const received = data.filter((d) => {
    const s = normalizeStatus(d.status);
    return s === "RECEIVED" || s === "DONE" || s === "SELESAI";
  }).length;
  const pending = Math.max(0, totalProyek - onDelivery - received);

  const statusLabel = error
    ? "ERROR"
    : totalProyek === 0
    ? "BELUM ADA"
    : received === totalProyek
    ? "SELESAI"
    : onDelivery > 0
    ? "IN TRANSIT"
    : "PENDING";

  const statusSublabel = error
    ? "Periksa koneksi API logistik"
    : totalProyek === 0
    ? "Belum ada pengiriman tercatat"
    : `${received}/${totalProyek} proyek diterima · ${pending} pending`;

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
            Supply Chain · Logistics
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Logistics Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Pemantauan pengiriman material antar proyek hingga konfirmasi terima
            (Surat Jalan / GR).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard/purchasing"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            Procurement
          </Link>
          <Link
            href="/dashboard/warehouse"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            <Warehouse className="h-3.5 w-3.5" />
            Warehouse
          </Link>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="font-semibold">Data logistik belum bisa dimuat</p>
            <p className="mt-0.5 text-xs text-rose-700">{error}</p>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Total Proyek"
          value={error ? "—" : totalProyek}
          type={error ? "text" : "number"}
          sublabel={`${new Intl.NumberFormat("id-ID").format(totalItem)} total item`}
          icon={<Truck className="h-4 w-4" />}
          accent="indigo"
        />
        <KpiCard
          title="On Delivery"
          value={error ? "—" : onDelivery}
          type={error ? "text" : "number"}
          sublabel="Sedang dalam pengiriman"
          icon={<Activity className="h-4 w-4" />}
          accent={onDelivery > 0 ? "indigo" : "slate"}
        />
        <KpiCard
          title="Received"
          value={error ? "—" : received}
          type={error ? "text" : "number"}
          sublabel="Selesai diterima di site"
          icon={<PackageCheck className="h-4 w-4" />}
          accent="emerald"
        />
        <KpiCard
          title="Status Logistik"
          value={statusLabel}
          type="text"
          sublabel={statusSublabel}
          icon={<CheckCircle2 className="h-4 w-4" />}
          accent={
            error
              ? "rose"
              : statusLabel === "SELESAI"
              ? "emerald"
              : statusLabel === "IN TRANSIT"
              ? "indigo"
              : "amber"
          }
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-5">
          <h2 className="text-base font-semibold text-slate-900">
            Status Pengiriman per Proyek
          </h2>
          <p className="text-xs text-slate-500">
            Menampilkan {data.length} proyek tercatat di{" "}
            <code>/api/logistik</code>
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3">Proyek</th>
                <th className="px-4 py-3 text-center">Total Item</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Last Update</th>
                <th className="px-5 py-3 text-right">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {data.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-12 text-center text-sm text-slate-400"
                  >
                    Belum ada data logistik.
                  </td>
                </tr>
              ) : (
                data.map((p) => {
                  const status = normalizeStatus(p.status);
                  return (
                    <tr
                      key={p.project_id}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-900">
                            {p.project_name || p.project_id}
                          </span>
                          {p.project_name && (
                            <span className="text-xs text-slate-500">
                              {p.project_id}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-center tabular-nums text-slate-700">
                        {new Intl.NumberFormat("id-ID").format(
                          Number(p.totalItem) || 0
                        )}{" "}
                        item
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadge(
                            status
                          )}`}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right text-xs text-slate-500">
                        {p.lastUpdate || "—"}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          href={`/dashboard/logistik/${encodeURIComponent(
                            p.project_id
                          )}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
                        >
                          Detail
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
