import Link from "next/link";
import { headers } from "next/headers";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  Package,
  Truck,
} from "lucide-react";
import KpiCard from "@/components/dashboard/KpiCard";
import type { MaterialRequestDetailResponse } from "@/lib/types/purchasing";

export const dynamic = "force-dynamic";

function safeDecode(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

async function getPurchasingDetail(projectId: string): Promise<{
  detail: MaterialRequestDetailResponse | null;
  error: string | null;
}> {
  try {
    const h = headers();
    const host = h.get("x-forwarded-host") || h.get("host");
    if (!host) {
      return { detail: null, error: "Host header tidak ditemukan." };
    }

    const forwardedProto = h.get("x-forwarded-proto")?.split(",")[0]?.trim();
    const protocol =
      forwardedProto ||
      (process.env.NODE_ENV === "development" ? "http" : "https");
    const cookie = h.get("cookie") ?? "";

    const res = await fetch(
      `${protocol}://${host}/api/purchasing/${encodeURIComponent(projectId)}`,
      {
        cache: "no-store",
        headers: cookie ? { cookie } : undefined,
      }
    );

    if (!res.ok) {
      return {
        detail: null,
        error: `Gagal memuat detail proyek (HTTP ${res.status}).`,
      };
    }

    const data: MaterialRequestDetailResponse = await res.json();
    return { detail: data, error: null };
  } catch (err) {
    return {
      detail: null,
      error:
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menghubungi API detail purchasing.",
    };
  }
}

function getStatusBadge(rawStatus: string) {
  const s = rawStatus.trim().toUpperCase();
  if (
    s === "RECEIVED" ||
    s === "DONE" ||
    s === "SELESAI" ||
    s === "CLOSED" ||
    s === "LUNAS"
  ) {
    return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
  }
  if (s === "APPROVED") {
    return "bg-sky-50 text-sky-700 ring-1 ring-sky-200";
  }
  if (
    s === "ORDERED" ||
    s === "ON_DELIVERY" ||
    s === "ON DELIVERY" ||
    s === "DELIVERED" ||
    s === "PARTIAL" ||
    s === "PROCESS" ||
    s === "IN_PROGRESS"
  ) {
    return "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200";
  }
  if (
    s === "CANCEL" ||
    s === "CANCELLED" ||
    s === "REJECTED" ||
    s === "HOLD"
  ) {
    return "bg-rose-50 text-rose-700 ring-1 ring-rose-200";
  }
  return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
}

function isUrl(value: string) {
  return /^https?:\/\//i.test(value.trim());
}

export default async function PurchasingDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const projectId = safeDecode(params.id);
  const { detail, error } = await getPurchasingDetail(projectId);

  const items = detail?.items ?? [];
  const tableHeaders = detail?.headers ?? [];
  const summary = detail?.summary ?? {
    received: 0,
    ordered: 0,
    pending: 0,
    progressPercent: 0,
    status: "PENDING",
  };

  return (
    <section className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            href="/dashboard/purchasing"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Procurement Dashboard
          </Link>
          <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-indigo-600">
            Detail Material Request · Google Sheets Live
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Proyek {projectId}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Data dibaca langsung dari tab <code>MATERIAL_REQUESTS</code> agar
            sinkron dengan ringkasan Procurement.
          </p>
        </div>

        <Link
          href={`/dashboard/logistik/${encodeURIComponent(projectId)}`}
          className="inline-flex h-9 items-center gap-1.5 self-start rounded-xl bg-slate-900 px-3.5 text-xs font-semibold text-white transition hover:bg-slate-800 sm:self-auto"
        >
          <Truck className="h-3.5 w-3.5" />
          Cek Logistik Proyek
        </Link>
      </div>

      {/* API Error Banner */}
      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="font-semibold">
              Detail Material Request belum bisa dimuat
            </p>
            <p className="mt-0.5 text-xs text-rose-700">{error}</p>
          </div>
        </div>
      )}

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Total Item"
          value={error ? "—" : items.length}
          type={error ? "text" : "number"}
          sublabel={`Status proyek: ${summary.status}`}
          icon={<Package className="h-4 w-4" />}
          accent="indigo"
        />
        <KpiCard
          title="Sudah Diterima"
          value={error ? "—" : summary.received}
          type={error ? "text" : "number"}
          sublabel={`${summary.progressPercent.toFixed(1)}% selesai diterima`}
          icon={<CheckCircle2 className="h-4 w-4" />}
          accent="emerald"
        />
        <KpiCard
          title="Order / Approved"
          value={error ? "—" : summary.ordered}
          type={error ? "text" : "number"}
          sublabel="Approved / Ordered / On Delivery"
          icon={<Truck className="h-4 w-4" />}
          accent="slate"
        />
        <KpiCard
          title="Pending"
          value={error ? "—" : summary.pending}
          type={error ? "text" : "number"}
          sublabel="Menunggu proses PO"
          icon={<Clock className="h-4 w-4" />}
          accent={summary.pending > 0 ? "amber" : "emerald"}
        />
      </div>

      {/* Live Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Daftar Item Material Request
            </h2>
            <p className="text-xs text-slate-500">
              Menampilkan {items.length} baris dari tab{" "}
              <code>MATERIAL_REQUESTS</code>
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-medium text-slate-600">
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Mode Baca (Read-Only)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="w-16 px-4 py-3 text-center">Row</th>
                {tableHeaders.length > 0 ? (
                  tableHeaders.map((head) => (
                    <th key={head} className="whitespace-nowrap px-4 py-3">
                      {head}
                    </th>
                  ))
                ) : (
                  <th className="px-4 py-3">Data</th>
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {items.length === 0 ? (
                <tr>
                  <td
                    colSpan={Math.max(tableHeaders.length + 1, 2)}
                    className="px-5 py-12 text-center text-sm text-slate-400"
                  >
                    Belum ada Material Request untuk proyek {projectId}.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr
                    key={`${item.rowNumber}-${item.req_id}`}
                    className="transition hover:bg-slate-50/80"
                  >
                    <td className="px-4 py-3 text-center text-xs text-slate-400 tabular-nums">
                      #{item.rowNumber}
                    </td>

                    {tableHeaders.map((head, colIdx) => {
                      const val = item.fields[head] || "—";
                      const isStatusCol =
                        head.trim().toLowerCase() === "status";

                      return (
                        <td
                          key={head}
                          className={`px-4 py-3 ${
                            colIdx === 0
                              ? "whitespace-nowrap font-semibold text-slate-900"
                              : "text-slate-700"
                          }`}
                        >
                          {isStatusCol && val !== "—" ? (
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadge(
                                val
                              )}`}
                            >
                              {val.toUpperCase()}
                            </span>
                          ) : val !== "—" && isUrl(val) ? (
                            <a
                              href={val}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-medium text-indigo-600 underline hover:text-indigo-800"
                            >
                              Buka File
                            </a>
                          ) : (
                            val
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Next Step Callout */}
      <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 text-xs leading-relaxed text-indigo-900">
        <p className="font-semibold">
          Siap di-upgrade ke Input Harga, Vendor, No. PO &amp; Simpan ke Google
          Sheets
        </p>
        <p className="mt-1 text-indigo-800">
          Untuk mengaktifkan edit &amp; kontrol 3-way matching (PO + Surat Jalan
          + Invoice sebelum masuk Finance AP), scope Google Auth perlu ditambah
          izin tulis (<code>spreadsheets</code>) dan relasi{" "}
          <code>mr_id</code> → <code>LOGISTIK</code> / <code>MASTER_VENDOR</code>{" "}
          bisa disambungkan langsung.
        </p>
      </div>
    </section>
  );
}
