
import StatusBadge from "@/components/dashboard/StatusBadge";
import type { BudgetStatus } from "@/lib/engine/budget";

type Props = {
  title: string;
  value?: number | string;
  subtitle?: string;
  type?: "money" | "text" | "status" | "count";
  statusValue?: BudgetStatus;
  accent?: "green" | "blue" | "amber" | "red";
};

const accents = {
  green: "bg-emerald-50 text-emerald-700",
  blue: "bg-blue-50 text-blue-700",
  amber: "bg-amber-50 text-amber-700",
  red: "bg-red-50 text-red-700",
};

function formatIDR(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function KpiCard({
  title,
  value,
  subtitle,
  type = "count",
  statusValue,
  accent = "green",
}: Props) {
  let displayValue: React.ReactNode = value ?? "—";

  if (type === "money" && typeof value === "number") {
    displayValue = formatIDR(value);
  }

  if (type === "count" && typeof value === "number") {
    displayValue = value.toLocaleString("id-ID");
  }

  return (
    <div className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <div
          className={`h-2.5 w-2.5 rounded-full ${
            accents[accent].split(" ")[0]
          }`}
        />
      </div>

      <div className="mt-4 min-h-9">
        {type === "status" && statusValue ? (
          <StatusBadge status={statusValue} />
        ) : (
          <p className="text-2xl font-semibold tracking-tight text-slate-900">
            {displayValue}
          </p>
        )}
      </div>

      {subtitle && (
        <p className="mt-3 text-xs text-slate-400">
          {subtitle}
        </p>
      )}
    </div>
  );
}
