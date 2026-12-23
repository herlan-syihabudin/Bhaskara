
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  {
    title: "MAIN MENU",
    items: [
      { label: "Overview", href: "/dashboard" },
      { label: "Projects", href: "/dashboard/projects" },
      { label: "CRM & Tender", href: "/dashboard/crm" },
    ],
  },
  {
    title: "OPERATIONS",
    items: [
      { label: "Procurement", href: "/dashboard/procurement" },
      { label: "Inventory", href: "/dashboard/inventory" },
      { label: "Documents", href: "/dashboard/documents" },
    ],
  },
  {
    title: "FINANCIAL",
    items: [
      { label: "Finance", href: "/dashboard/finance" },
      { label: "Accounting", href: "/dashboard/accounting" },
      { label: "Reports", href: "/dashboard/reports" },
    ],
  },
  {
    title: "ADMINISTRATION",
    items: [
      { label: "Human Resources", href: "/dashboard/hr" },
      { label: "Settings", href: "/dashboard/settings" },
    ],
  },
];

function MenuItem({
  item,
  pathname,
}: {
  item: { label: string; href: string };
  pathname: string;
}) {
  const isActive =
    item.href === "/dashboard"
      ? pathname === "/dashboard"
      : pathname === item.href || pathname.startsWith(`${item.href}/`);

  return (
    <Link
      href={item.href}
      aria-current={isActive ? "page" : undefined}
      className={`flex items-center rounded-lg px-3 py-2.5 text-sm transition ${
        isActive
          ? "bg-emerald-700 font-semibold text-white"
          : "text-slate-300 hover:bg-slate-800 hover:text-white"
      }`}
    >
      {item.label}
    </Link>
  );
}

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop Sidebar */}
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
                  <MenuItem
                    key={item.label}
                    item={item}
                    pathname={pathname}
                  />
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

      {/* Mobile Navigation */}
      <div className="border-b border-slate-700 bg-[#101C2B] px-4 py-3 lg:hidden">
        <div className="font-bold text-white">
          BBM<span className="text-emerald-400">.</span>
        </div>

        <nav className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {navigation.flatMap((group) =>
            group.items.map((item) => {
              const isActive =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`whitespace-nowrap rounded-md px-3 py-2 text-xs font-medium transition ${
                    isActive
                      ? "bg-emerald-700 text-white"
                      : "bg-slate-800 text-slate-300"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })
          )}
        </nav>
      </div>
    </>
  );
}
