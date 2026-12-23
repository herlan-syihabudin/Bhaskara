"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  Bell,
  Clock,
  Menu,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";

type HeaderProps = {
  user?: { name: string; role: string; initials: string };
  hasUnreadNotifications?: boolean;
  onOpenMobileMenu?: () => void;
};

const DEFAULT_USER = {
  name: "Administrator",
  role: "Management",
  initials: "BB",
};

const ROUTE_TITLES: Record<string, { title: string; group: string }> = {
  "/dashboard": { title: "Owner Dashboard", group: "Direksi" },
  "/dashboard/approvals": { title: "Antrean Approval", group: "Direksi" },
  "/dashboard/ai": { title: "BhaskaraBOT AI", group: "Direksi" },

  "/dashboard/marketing": { title: "Marketing & CRM", group: "Business Development" },
  "/dashboard/marketing/tender": { title: "Tender Management", group: "Business Development" },
  "/dashboard/marketing/quotation": { title: "Quotation & Commercial", group: "Business Development" },

  "/dashboard/estimator": { title: "Estimator (BOQ/RAB/RAP)", group: "Engineering" },
  "/dashboard/engineering": { title: "Engineering", group: "Engineering" },

  "/dashboard/pm": { title: "Project Management", group: "Project Delivery" },
  "/dashboard/site-operations": { title: "Site Operations", group: "Project Delivery" },
  "/dashboard/k3l": { title: "K3L & SMKK", group: "Project Delivery" },
  "/dashboard/documents": { title: "Document Control", group: "Project Delivery" },

  "/dashboard/purchasing": { title: "Procurement", group: "Supply Chain" },
  "/dashboard/warehouse": { title: "Warehouse", group: "Supply Chain" },
  "/dashboard/logistik": { title: "Logistics", group: "Supply Chain" },

  "/dashboard/finance": { title: "Finance Overview", group: "Finance & Accounting" },
  "/dashboard/finance/kas-bank": { title: "Kas & Bank", group: "Finance & Accounting" },
  "/dashboard/finance/piutang": { title: "Piutang (AR) & Retensi", group: "Finance & Accounting" },
  "/dashboard/finance/hutang": { title: "Hutang (AP) & Rencana Bayar", group: "Finance & Accounting" },
  "/dashboard/accounting": { title: "Accounting Overview", group: "Finance & Accounting" },
  "/dashboard/accounting/jurnal": { title: "Jurnal & Buku Besar", group: "Finance & Accounting" },
  "/dashboard/accounting/aset": { title: "Aset Tetap & Penyusutan", group: "Finance & Accounting" },
  "/dashboard/accounting/laporan": { title: "Laporan SAK EP", group: "Finance & Accounting" },
  "/dashboard/tax": { title: "Tax (Coretax)", group: "Finance & Accounting" },

  "/dashboard/payroll/karyawan": { title: "Data Karyawan", group: "Human Resources" },
  "/dashboard/payroll/absensi": { title: "Absensi", group: "Human Resources" },
  "/dashboard/payroll/kasbon": { title: "Kasbon", group: "Human Resources" },
  "/dashboard/payroll": { title: "Payroll Overview", group: "Human Resources" },
  "/dashboard/payroll/generate": { title: "Generate Payroll", group: "Human Resources" },

  "/dashboard/admin/users": { title: "User Management", group: "Administration" },
  "/dashboard/admin/settings": { title: "System Settings", group: "Administration" },
};

const QUICK_ROUTES = Object.entries(ROUTE_TITLES).map(([href, meta]) => ({
  href,
  ...meta,
}));

export default function Header({
  user = DEFAULT_USER,
  hasUnreadNotifications = false,
  onOpenMobileMenu,
}: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const pageMeta = useMemo(() => {
    if (ROUTE_TITLES[pathname]) return ROUTE_TITLES[pathname];
    const match = Object.keys(ROUTE_TITLES)
      .filter((key) => key !== "/dashboard" && pathname.startsWith(`${key}/`))
      .sort((a, b) => b.length - a.length)[0];
    return match
      ? ROUTE_TITLES[match]
      : { title: "Dashboard", group: "ERP Bhaskara" };
  }, [pathname]);

  const filteredRoutes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return QUICK_ROUTES;
    return QUICK_ROUTES.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.group.toLowerCase().includes(q) ||
        r.href.toLowerCase().includes(q)
    );
  }, [query]);

  // Shortcut Ctrl+K / Cmd+K
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery("");
    }
  }, [searchOpen]);

  // Close notification dropdown on outside click
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    if (notifOpen) document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [notifOpen]);

  const goTo = (href: string) => {
    setSearchOpen(false);
    router.push(href);
  };

  return (
    <>
      <header className="sticky top-0 z-20 flex min-h-[72px] items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-8">
        {/* LEFT: Hamburger + Breadcrumb */}
        <div className="flex min-w-0 items-center gap-3">
          {onOpenMobileMenu && (
            <button
              type="button"
              onClick={onOpenMobileMenu}
              aria-label="Buka menu navigasi"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
          )}
          <div className="min-w-0">
            <p className="truncate text-[11px] font-medium text-slate-400">
              {pageMeta.group}
            </p>
            <h2 className="truncate text-sm font-semibold text-slate-900 sm:text-base">
              {pageMeta.title}
            </h2>
          </div>
        </div>

        {/* RIGHT: Search, Status, Notifications, Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-500 transition hover:border-slate-300 hover:bg-white sm:w-56 md:w-64"
          >
            <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="hidden truncate sm:inline">Cari modul atau menu...</span>
            <kbd className="ml-auto hidden rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-400 sm:inline">
              Ctrl K
            </kbd>
          </button>

          <div className="hidden items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700 xl:flex">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Maker–Checker–Approver</span>
          </div>

          {/* Notifications */}
          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label="Notifikasi"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
            >
              <Bell className="h-4 w-4" />
              {hasUnreadNotifications && (
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                  <p className="text-xs font-semibold text-slate-900">
                    Notifikasi Sistem
                  </p>
                  <Link
                    href="/dashboard/approvals"
                    onClick={() => setNotifOpen(false)}
                    className="text-[11px] font-medium text-indigo-600 hover:underline"
                  >
                    Lihat Approval
                  </Link>
                </div>
                <div className="divide-y divide-slate-100 text-xs">
                  <div className="flex gap-2.5 px-4 py-3 hover:bg-slate-50">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                    <div>
                      <p className="font-medium text-slate-800">
                        Deadline Coretax bulanan
                      </p>
                      <p className="mt-0.5 text-slate-500">
                        PPh 21/Unifikasi: setor tgl 15, lapor tgl 20. PPN: akhir bulan berikutnya.
                      </p>
                    </div>
                  </div>
                  <div className="px-4 py-3 text-slate-500">
                    {hasUnreadNotifications
                      ? "Ada item pengajuan yang menunggu verifikasi Direksi."
                      : "Semua notifikasi kritis sudah ditinjau."}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* User Chip */}
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white py-1 pl-1 pr-2.5 transition hover:bg-slate-50 sm:pr-3"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-[11px] font-bold text-white">
              {user.initials}
            </div>
            <div className="hidden text-left leading-tight sm:block">
              <p className="text-xs font-semibold text-slate-900">{user.name}</p>
              <p className="text-[10px] text-slate-500">{user.role}</p>
            </div>
          </Link>
        </div>
      </header>

      {/* Command Palette Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/40 px-4 pt-20 backdrop-blur-xs"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && filteredRoutes[0]) {
                    goTo(filteredRoutes[0].href);
                  }
                }}
                placeholder="Lompat ke modul (mis. finance, pajak, payroll, purchasing)..."
                className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {filteredRoutes.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-400">
                  Modul tidak ditemukan untuk &ldquo;{query}&rdquo;.
                </p>
              ) : (
                filteredRoutes.map((route) => (
                  <button
                    key={route.href}
                    type="button"
                    onClick={() => goTo(route.href)}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition hover:bg-slate-100"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {route.title}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {route.group} · {route.href}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-300" />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
