"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  {
    title: "MAIN MENU",
    items: [
      { label: "Overview", href: "/dashboard" },
      { label: "Projects", href: "/dashboard/projects" },
      { label: "CRM & Tender", href: "#", disabled: true },
    ],
  },
  // ... rest
];

function isActive(href: string, pathname: string) {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function MenuItem({
  item,
  pathname,
}: {
  item: { label: string; href: string; disabled?: boolean };
  pathname: string;
}) {
  const active = !item.disabled && isActive(item.href, pathname);

  const className = `flex items-center justify-between rounded-lg px-3 py-2.5 text-sm transition-colors ${
    active
      ? "bg-emerald-700 text-white font-semibold"
      : item.disabled
      ? "text-slate-500 cursor-not-allowed"
      : "text-slate-300 hover:bg-slate-800 hover:text-white"
  }`;

  if (item.disabled) {
    return (
      <div className={className} aria-disabled="true" title="Segera hadir">
        <span>{item.label}</span>
        <span className="text-[10px] uppercase tracking-wide text-slate-400">
          Soon
        </span>
      </div>
    );
  }

  return (
    <Link
      href={item.href}
      className={className}
      aria-current={active ? "page" : undefined}
    >
      {item.label}
    </Link>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const enabledItems = navigation.flatMap((g) => g.items).filter((i) => !i.disabled);

  return (
    <>
      <aside className="hidden w-64 shrink-0 flex-col bg-brand-dark text-white lg:flex">
        <div className="border-b border-white/10 px-6 py-6">
          <div className="text-lg font-bold tracking-wide">
            BBM<span className="text-emerald-400" aria-hidden="true">.</span>
          </div>
          <p className="mt-1 text-xs text-slate-400">Enterprise Management</p>
        </div>

        <nav aria-label="Main navigation" className="flex-1 min-h-0 space-y-7 overflow-y-auto px-4 py-7">
          {navigation.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-3 text-[10px] font-semibold tracking-[0.16em] text-slate-500">
                {group.title}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => (
                  <MenuItem key={item.href} item={item} pathname={pathname} />
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 px-6 py-5">
          <p className="text-xs font-medium text-slate-300">PT Bhaskara Buana Mulya</p>
          <p className="mt-1 text-[11px] text-slate-500">Internal Management System</p>
        </div>
      </aside>

      <div className="border-b border-slate-200 bg-brand-dark px-4 py-3 lg:hidden">
        <div className="font-bold text-white">
          BBM<span className="text-emerald-400" aria-hidden="true">.</span>
        </div>
        <nav aria-label="Mobile navigation" className="mt-3 flex gap-2 overflow-x-auto">
          {enabledItems.map((item) => {
            const active = isActive(item.href, pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`whitespace-nowrap rounded-md px-3 py-2 text-xs font-medium ${
                  active
                    ? "bg-emerald-700 text-white"
                    : "bg-slate-800 text-slate-200"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </>
  );
}
