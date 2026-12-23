import type { ReactNode } from "react";
import StatusBadge from "@/components/dashboard/StatusBadge";
import type { BudgetStatus } from "@/lib/engine/budget";
import { formatIDR } from "@/lib/format";

const accents = {
  green: { dot: "bg-emerald-500", bg: "bg-emerald-50", text: "text-emerald-700" },
  blue:  { dot: "bg-blue-500",    bg: "bg-blue-50",    text: "text-blue-700" },
  amber: { dot: "bg-amber-500",   bg: "bg-amber-50",   text: "text-amber-700" },
  red:   { dot: "bg-red-500",     bg: "bg-red-50",     text: "text-red-700" },
} as const;

type BaseProps = {
  title: string;
  subtitle?: string;
  accent?: keyof typeof accents;
};

type Props = BaseProps &
  (
    | { type: "status"; statusValue: BudgetStatus; value?: never }
    | { type?: "money" | "text" | "count"; value?: number | string; statusValue?: never }
  );

export default function KpiCard({
  title,
  value,
  subtitle,
  type = "count",
  statusValue,
  accent = "green",
}: Props) {
  const a = accents[accent];

  let displayValue: ReactNode = value ?? "—";
  if (type === "money" && value !== undefined) {
    const n = Number(value);
    displayValue = Number.isFinite(n) ? formatIDR(n) : "—";
  } else if (type === "count" && value !== undefined) {
    const n = Number(value);
    displayValue = Number.isFinite(n) ? n.toLocaleString("id-ID") : "—";
  }

  return (
    <div className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500 truncate">{title}</p>
        <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${a.dot}`} aria-hidden="true" />
      </div>

      <div className="mt-4 min-h-9 flex items-center">
        {type === "status" ? (
          <StatusBadge status={statusValue} />
        ) : (
          <p className="text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {displayValue}
          </p>
        )}
      </div>

      {subtitle && (
        <p className="mt-3 text-xs text-slate-400 line-clamp-2">{subtitle}</p>
      )}
    </div>
  );
}
