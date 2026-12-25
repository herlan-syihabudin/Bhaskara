import Link from "next/link";
import type { ReactNode } from "react";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Minus,
  ShieldAlert,
} from "lucide-react";

export type KpiCardProps = {
  title: string;
  value?: number | string;
  type?: "currency" | "money" | "number" | "text" | "status" | "percent";
  statusValue?: string;
  sublabel?: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  accent?: "slate" | "indigo" | "emerald" | "amber" | "rose";
  delta?: number | null;
  deltaLabel?: string;
  href?: string;
  loading?: boolean;
  compact?: boolean;
};

function parseNumeric(val: number | string | undefined): number {
  if (typeof val === "number") return Number.isFinite(val) ? val : 0;
  if (typeof val !== "string") return 0;
  const trimmed = val.trim();
  if (!trimmed || trimmed === "—") return 0;
  // Tangani format id-ID (Rp1.250.000,50) maupun angka polos
  const normalized = trimmed
    .replace(/[^\d,.-]/g, "")
    .replace(/\.(?=\d{3}(\D|$))/g, "")
    .replace(",", ".");
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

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

const ACCENT_STYLES: Record<
  NonNullable<KpiCardProps["accent"]>,
  { bar: string; iconWrap: string }
> = {
  slate: { bar: "bg-slate-900", iconWrap: "bg-slate-100 text-slate-700" },
  indigo: { bar: "bg-indigo-600", iconWrap: "bg-indigo-50 text-indigo-600" },
  emerald: { bar: "bg-emerald-500", iconWrap: "bg-emerald-50 text-emerald-600" },
  amber: { bar: "bg-amber-500", iconWrap: "bg-amber-50 text-amber-600" },
  rose: { bar: "bg-rose-500", iconWrap: "bg-rose-50 text-rose-600" },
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
  delta = null,
  deltaLabel,
  href,
  loading = false,
  compact = false,
}: KpiCardProps) {
  const numericVal = parseNumeric(value);
  const normalizedStatus = String(statusValue || "AMAN").toUpperCase();
  const isMoney = type === "currency" || type === "money";
  const accentStyle = ACCENT_STYLES[accent];

  let displayValue = value === "—" ? "—" : String(value ?? 0);
  const autoSublabel: ReactNode =
    sublabel ?? subtitle ?? (isMoney && value !== "—" ? formatRupiahFull(numericVal) : null);

  if (value !== "—") {
    if (isMoney) {
      displayValue = formatRupiahCompact(numericVal);
    } else if (type === "number") {
      displayValue = new Intl.NumberFormat("id-ID").format(numericVal);
    } else if (type === "percent") {
      displayValue = `${numericVal.toFixed(1).replace(".", ",")}%`;
    }
  }

  const statusConfig =
    normalizedStatus === "BAHAYA" || normalizedStatus === "CRITICAL"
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

  const deltaMeta =
    typeof delta === "number" && Number.isFinite(delta)
      ? delta > 0
        ? {
            cls: "text-emerald-700 bg-emerald-50",
            Icon: ArrowUpRight,
            text: `+${delta.toFixed(1).replace(".", ",")}%`,
          }
        : delta < 0
        ? {
            cls: "text-rose-700 bg-rose-50",
            Icon: ArrowDownRight,
            text: `${delta.toFixed(1).replace(".", ",")}%`,
          }
        : {
            cls: "text-slate-600 bg-slate-100",
            Icon: Minus,
            text: "0,0%",
          }
      : null;

  const cardBody = (
    <div
      className={`group relative min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-slate-300 hover:shadow ${
        compact ? "p-4" : "p-5"
      }`}
    >
      <span
        className={`absolute inset-x-0 top-0 h-1 ${
          type === "status" ? statusConfig.bar : accentStyle.bar
        }`}
      />

      <div className="flex items-start justify-between gap-2">
        <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          {title}
        </p>
        {icon && (
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition group-hover:scale-[1.03] ${accentStyle.iconWrap}`}
          >
            {icon}
          </div>
        )}
      </div>

      {loading ? (
        <div className="mt-3 space-y-2 animate-pulse">
          <div className="h-7 w-28 rounded-lg bg-slate-100" />
          <div className="h-3.5 w-20 rounded bg-slate-100" />
        </div>
      ) : type === "status" ? (
        <div className="mt-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold ${statusConfig.wrap}`}
          >
            <statusConfig.Icon className="h-4 w-4" />
            {normalizedStatus}
          </span>
          {autoSublabel && (
            <p className="mt-2.5 truncate text-xs text-slate-500">{autoSublabel}</p>
          )}
        </div>
      ) : (
        <div className="mt-2.5 min-w-0">
          <p
            title={isMoney && value !== "—" ? formatRupiahFull(numericVal) : displayValue}
            className={`truncate font-bold tracking-tight text-slate-900 tabular-nums ${
              compact ? "text-xl" : "text-2xl"
            }`}
          >
            {displayValue}
          </p>

          {(autoSublabel || deltaMeta) && (
            <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
              {autoSublabel ? (
                <span className="truncate text-slate-500 tabular-nums">
                  {autoSublabel}
                </span>
              ) : (
                <span />
              )}
              {deltaMeta && (
                <span
                  title={deltaLabel}
                  className={`inline-flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${deltaMeta.cls}`}
                >
                  <deltaMeta.Icon className="h-3 w-3" />
                  {deltaMeta.text}
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-2xl">
        {cardBody}
      </Link>
    );
  }

  return cardBody;
}
