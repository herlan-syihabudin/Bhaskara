import Link from "next/link";
import { headers } from "next/headers";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  PackageCheck,
  ShoppingCart,
  Truck,
  Warehouse,
} from "lucide-react";
import KpiCard from "@/components/dashboard/KpiCard";

export const dynamic = "force-dynamic";

type ProjectLogisticsStatus =
  | "WAITING_DELIVERY"
  | "IN_TRANSIT"
  | "PARTIALLY_RECEIVED"
  | "RECEIVED"
  | "CANCELLED";

type LogistikSummaryItem = {
  project_id: string;
  project_name?: string;
  totalItem: number;
  status: string;
  statusKode: ProjectLogisticsStatus;
  waitingCount: number;
  transitCount: number;
  partialCount: number;
  receivedCount: number;
  lastUpdate?: string;
};

function safeStr(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

function classifyRowBucket(row: {
  status_kode?: string;
  status_terima?: string;
  status?: string;
  no_sj?: string;
  status_po?: string;
}): ProjectLogisticsStatus {
  const kode = safeStr(row.status_kode).trim().toUpperCase();
  if (
    kode === "WAITING_DELIVERY" ||
    kode === "IN_TRANSIT" ||
    kode === "PARTIALLY_RECEIVED" ||
    kode === "RECEIVED" ||
    kode === "CANCELLED"
  ) {
    return kode;
  }

  const poUpper = safeStr(row.status_po).trim().toUpperCase();
  if (poUpper === "CANCELLED" || poUpper === "BATAL") return "CANCELLED";

  const st = safeStr(row.status_terima || row.status).trim().toUpperCase();
  if (st.includes("PARTIAL")) return "PARTIALLY_RECEIVED";
  if (
    st.includes("RECEIVED") ||
    st.includes("DELIVERED") ||
    st.includes("DITERIMA") ||
    st.includes("SELESAI")
  ) {
    return "RECEIVED";
  }
  if (safeStr(row.no_sj).trim() || st.includes("TRANSIT") || st.includes("DELIVERY")) {
    return "IN_TRANSIT";
  }
  return "WAITING_DELIVERY";
}

function aggregateProjectStatus(buckets: ProjectLogisticsStatus[]): {
  statusKode: ProjectLogisticsStatus;
  waitingCount: number;
  transitCount: number;
  partialCount: number;
  receivedCount: number;
} {
  let waitingCount = 0;
  let transitCount = 0;
  let partialCount = 0;
  let receivedCount = 0;
  let cancelledCount = 0;

  for (const b of buckets) {
    if (b === "WAITING_DELIVERY") waitingCount += 1;
    else if (b === "IN_TRANSIT") transitCount += 1;
    else if (b === "PARTIALLY_RECEIVED") partialCount += 1;
    else if (b === "RECEIVED") receivedCount += 1;
    else if (b === "CANCELLED") cancelledCount += 1;
  }

  const total = buckets.length;
  let statusKode: ProjectLogisticsStatus = "WAITING_DELIVERY";

  if (total === 0) {
    statusKode = "WAITING_DELIVERY";
  } else if (cancelledCount === total) {
    statusKode = "CANCELLED";
  } else if (receivedCount + cancelledCount === total) {
    statusKode = "RECEIVED";
  } else if (partialCount > 0 || (receivedCount > 0 && (waitingCount > 0 || transitCount > 0))) {
    statusKode = "PARTIALLY_RECEIVED";
  } else if (transitCount > 0) {
    statusKode = "IN_TRANSIT";
  } else {
    statusKode = "WAITING_DELIVERY";
  }

  return {
    statusKode,
    waitingCount,
    transitCount,
    partialCount,
    receivedCount,
  };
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

    const rawItems = Array.isArray(json)
      ? json
      : Array.isArray(json?.items)
      ? json.items
      : [];

    const grouped = new Map<
      string,
      {
        project_id: string;
        project_name: string;
        buckets: ProjectLogisticsStatus[];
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
        project_name: safeStr(r?.project_name).trim() || projectMap.get(key) || "",
        buckets: [],
        count: 0,
        lastUpdate: "",
      };

      entry.count += 1;
      entry.buckets.push(classifyRowBucket(r));

      const dt = safeStr(r?.tgl_terima || r?.tgl_kirim || r?.lastUpdate).trim();
      if (dt && (!entry.lastUpdate || dt > entry.lastUpdate)) {
        entry.lastUpdate = dt;
      }
      grouped.set(key, entry);
    }

    const summary: LogistikSummaryItem[] = Array.from(grouped.values())
      .map((v) => {
        const agg = aggregateProjectStatus(v.buckets);
        return {
          project_id: v.project_id,
          project_name: v.project_name,
          totalItem: v.count,
          status: agg.statusKode.replace("_", " "),
          statusKode: agg.statusKode,
          waitingCount: agg.waitingCount,
          transitCount: agg.transitCount,
          partialCount: agg.partialCount,
          receivedCount: agg.receivedCount,
          lastUpdate: v.lastUpdate,
        };
      })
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

function getStatusBadge(statusKode: ProjectLogisticsStatus) {
  switch (statusKode) {
    case "RECEIVED":
      return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
    case "PARTIALLY_RECEIVED":
      return "bg-amber-50 text-amber-800 ring-1 ring-amber-200";
    case "IN_TRANSIT":
      return "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200";
    case "CANCELLED":
      return "bg-rose-50 text-rose-700 ring-1 ring-rose-200";
    default:
      return "bg-slate-100 text-slate-700 ring-1 ring-slate-200";
  }
}

function formatStatusLabel(statusKode: ProjectLogisticsStatus) {
  switch (statusKode) {
    case "WAITING_DELIVERY":
      return "WAITING DELIVERY";
    case "IN_TRANSIT":
      return "IN TRANSIT";
    case "PARTIALLY_RECEIVED":
      return "PARTIALLY RECEIVED";
    case "RECEIVED":
      return "RECEIVED";
    case "CANCELLED":
      return "CANCELLED";
  }
}

export default async function LogistikDashboardPage() {
  const { data, error } = await getLogistikSummary();

  const totalProyek = data.length;
  const totalItem = data.reduce((sum, d) => sum + (Number(d.totalItem) || 0), 0);

  const waitingDelivery = data.filter((d) => d.statusKode === "WAITING_DELIVERY").length;
  const inTransit = data.filter((d) => d.statusKode === "IN_TRANSIT").length;
  const partialReceived = data.filter(
    (d) => d.statusKode === "PARTIALLY_RECEIVED"
  ).length;
  const received = data.filter((d) => d.statusKode === "RECEIVED").length;

  const activeDeliveryProjects = inTransit + partialReceived;

  const statusLabel = error
    ? "ERROR"
    : totalProyek === 0
    ? "BELUM ADA"
    : received === totalProyek
    ? "RECEIVED"
    : partialReceived > 0
    ? "PARTIAL"
    : inTransit > 0
    ? "IN TRANSIT"
    : "WAITING SJ";

  const statusSublabel = error
    ? "Periksa koneksi API logistik"
    : totalProyek === 0
    ? "Belum ada pengiriman tercatat"
    : `${received} full · ${partialReceived} partial · ${inTransit} transit · ${waitingDelivery} waiting`;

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
          sublabel={`${new Intl.NumberFormat("id-ID").format(totalItem)} total item · ${waitingDelivery} waiting SJ`}
          icon={<Truck className="h-4 w-4" />}
          accent="indigo"
        />
        <KpiCard
          title="Active Delivery"
          value={error ? "—" : activeDeliveryProjects}
          type={error ? "text" : "number"}
          sublabel={`${inTransit} in transit · ${partialReceived} partial GR`}
          icon={<Activity className="h-4 w-4" />}
          accent={activeDeliveryProjects > 0 ? "indigo" : "slate"}
        />
        <KpiCard
          title="Received"
          value={error ? "—" : received}
          type={error ? "text" : "number"}
          sublabel="Seluruh item diterima di site"
          icon={<PackageCheck className="h-4 w-4" />}
          accent="emerald"
        />
        <KpiCard
          title="Ringkasan Status"
          value={statusLabel}
          type="text"
          sublabel={statusSublabel}
          icon={
            waitingDelivery > 0 && inTransit === 0 && partialReceived === 0 ? (
              <Clock className="h-4 w-4" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )
          }
          accent={
            error
              ? "rose"
              : statusLabel === "RECEIVED"
              ? "emerald"
              : statusLabel === "PARTIAL"
              ? "amber"
              : statusLabel === "IN TRANSIT"
              ? "indigo"
              : "slate"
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
                data.map((p) => (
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
                          p.statusKode
                        )}`}
                      >
                        {formatStatusLabel(p.statusKode)}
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
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
