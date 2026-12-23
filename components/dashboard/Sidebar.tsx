
import Link from "next/link";

const navigation = [
  {
    title: "MAIN MENU",
    items: [
      { label: "Overview", href: "/dashboard", active: true },
      { label: "Projects", href: "/dashboard/projects" },
      { label: "CRM & Tender", href: "#", disabled: true },
    ],
  },
  {
    title: "OPERATIONS",
    items: [
      { label: "Procurement", href: "#", disabled: true },
      { label: "Inventory", href: "#", disabled: true },
      { label: "Documents", href: "#", disabled: true },
    ],
  },
  {
    title: "FINANCIAL",
    items: [
      { label: "Finance", href: "#", disabled: true },
      { label: "Accounting", href: "#", disabled: true },
      { label: "Reports", href: "#", disabled: true },
    ],
  },
  {
    title: "ADMINISTRATION",
    items: [
      { label: "Human Resources", href: "#", disabled: true },
      { label: "Settings", href: "#", disabled: true },
    ],
  },
];

function MenuItem({
  item,
}: {
  item: {
    label: string;
    href: string;
    active?: boolean;
    disabled?: boolean;
  };
}) {
  const className = `flex items-center justify-between rounded-lg px-3 py-2.5 text-sm transition ${
    item.active
      ? "bg-emerald-700 text-white font-semibold"
      : item.disabled
      ? "text-slate-500 cursor-not-allowed"
      : "text-slate-300 hover:bg-slate-800 hover:text-white"
  }`;

  if (item.disabled) {
    return (
      <div className={className} aria-disabled="true">
        <span>{item.label}</span>
        <span className="text-[10px] uppercase tracking-wide text-slate-500">
          Soon
        </span>
      </div>
    );
  }

  return (
    <Link href={item.href} className={className}>
      {item.label}
    </Link>
  );
}

export default function Sidebar() {
  return (
    <>
      <aside className="hidden w-64 shrink-0 flex-col bg-[#101C2B] text-white lg:flex">
        <div className="border-b border-white/10 px-6 py-6">
          <div className="text-lg font-bold tracking-wide">
            BBM<span className="text-emerald-400">.</span>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Enterprise Management
          </p>
        </div>

        <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-7">
          {navigation.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-3 text-[10px] font-semibold tracking-[0.16em] text-slate-500">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => (
                  <MenuItem key={item.label} item={item} />
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 px-6 py-5">
          <p className="text-xs font-medium text-slate-300">
            PT Bhaskara Buana Mulya
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Internal Management System
          </p>
        </div>
      </aside>

      <div className="border-b border-slate-200 bg-[#101C2B] px-4 py-3 lg:hidden">
        <div className="font-bold text-white">
          BBM<span className="text-emerald-400">.</span>
        </div>
        <nav className="mt-3 flex gap-2 overflow-x-auto">
          <Link
            href="/dashboard"
            className="whitespace-nowrap rounded-md bg-emerald-700 px-3 py-2 text-xs font-medium text-white"
          >
            Overview
          </Link>
          <Link
            href="/dashboard/projects"
            className="whitespace-nowrap rounded-md bg-slate-800 px-3 py-2 text-xs text-slate-200"
          >
            Projects
          </Link>
        </nav>
      </div>
    </>
  );
}
