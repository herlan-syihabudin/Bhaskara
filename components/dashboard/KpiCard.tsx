import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, ShieldAlert } from "lucide-react";

export type KpiCardProps = {
  title: string;
  value?: number | string;
  type?: "currency" | "money" | "number" | "text" | "status" | "percent";
  statusValue?: string;
  sublabel?: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  accent?: "slate" | "indigo" | "emerald" | "amber" | "rose";
};

function formatRupiahFull(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatRupiahCompact(amount: number) {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";
  if (abs >= 1_000_000_000_000) {
    return `${sign}Rp${(abs / 1_000_000_000_000).toFixed(2).replace(".", ",")} T`;
  }
  if (abs >= 1_000_000_000) {
    return `${sign}Rp${(abs / 1_000_000_000).toFixed(2).replace(".", ",")} M`;
  }
  if (abs >= 1_000_000) {
    return `${sign}Rp${(abs / 1_000_000).toFixed(1).replace(".", ",")} jt`;
  }
  return formatRupiahFull(amount);
}

const ACCENT_BAR: Record<NonNullable<KpiCardProps["accent"]>, string> = {
  slate: "bg-slate-900",
  indigo: "bg-indigo-600",
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
  rose: "bg-rose-500",
};

export default function KpiCard({
  title,
  value = 0,
  type = "currency",
  statusValue = "AMAN",
  sublabel,
  subtitle,
  icon,
  accent = "slate",
}: KpiCardProps) {
  const numericVal = typeof value === "number" ? value : Number(value) || 0;
  const normalizedStatus = String(statusValue).toUpperCase();
  const isMoney = type === "currency" || type === "money";

  let displayValue: string = String(value);
  let autoSublabel: ReactNode = sublabel ?? subtitle;

  if (isMoney) {
    displayValue = formatRupiahCompact(numericVal);
    if (!autoSublabel) autoSublabel = formatRupiahFull(numericVal);
  } else if (type === "number") {
    displayValue = new Intl.NumberFormat("id-ID").format(numericVal);
  } else if (type === "percent") {
    displayValue = `${numericVal.toFixed(1).replace(".", ",")}%`;
  }

  const statusConfig =
    normalizedStatus === "BAHAYA"
      ? {
          wrap: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
          bar: "bg-rose-500",
          Icon: ShieldAlert,
        }
      : normalizedStatus === "WARNING"
      ? {
          wrap: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
          bar: "bg-amber-500",
          Icon: AlertTriangle,
        }
      : {
          wrap: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
          bar: "bg-emerald-500",
          Icon: CheckCircle2,
        };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow">
      <span
        className={`absolute inset-x-0 top-0 h-1 ${
          type === "status" ? statusConfig.bar : ACCENT_BAR[accent]
        }`}
      />

      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
          {title}
        </p>
        {icon && (
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            {icon}
          </div>
        )}
      </div>

      {type === "status" ? (
        <div className="mt-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold ${statusConfig.wrap}`}
          >
            <statusConfig.Icon className="h-4 w-4" />
            {normalizedStatus}
          </span>
          {autoSublabel && (
            <p className="mt-2.5 text-xs text-slate-500">{autoSublabel}</p>
          )}
        </div>
      ) : (
        <div className="mt-2.5">
          <p
            title={isMoney ? formatRupiahFull(numericVal) : undefined}
            className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums"
          >
            {displayValue}
          </p>
          {autoSublabel && (
            <p className="mt-1 truncate text-xs text-slate-500 tabular-nums">
              {autoSublabel}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
