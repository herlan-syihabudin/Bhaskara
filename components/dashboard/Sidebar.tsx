
"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  ArrowLeftRight,
  Banknote,
  BookOpen,
  Briefcase,
  Building2,
  Calculator,
  CalendarCheck,
  ChevronDown,
  ClipboardCheck,
  ClipboardList,
  Compass,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  FileSearch,
  FolderKanban,
  Gavel,
  HandCoins,
  HardHat,
  Landmark,
  LayoutDashboard,
  Package,
  PackagePlus,
  PanelLeftClose,
  PanelLeftOpen,
  Receipt,
  Scale,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Target,
  Truck,
  UserCog,
  Users,
  Wallet,
  Warehouse,
  X,
  Send,
  GitCompare,
  BadgeCheck,
  BarChart3,
} from "lucide-react";

type NavLinkItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: string | number;
  badgeTone?: "slate" | "rose" | "indigo";
  comingSoon?: boolean;
};

type NavChildItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  comingSoon?: boolean;
};

type NavGroupItem = {
  label: string;
  icon: LucideIcon;
  children: NavChildItem[];
};

type NavItem = NavLinkItem | NavGroupItem;

type NavSection = {
  title: string;
  items: NavItem[];
};

type SidebarProps = {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
  pendingApprovalCount?: number;
};

const EXACT_MATCH_ROUTES = new Set([
  "/dashboard",
  "/dashboard/marketing",
  "/dashboard/finance",
  "/dashboard/accounting",
  "/dashboard/payroll",
]);

function buildSections(pendingApprovalCount = 0): NavSection[] {
  return [
    {
      title: "DIREKSI",
      items: [
        {
          href: "/dashboard",
          label: "Owner Dashboard",
          icon: LayoutDashboard,
        },
        {
          href: "/dashboard/approvals",
          label: "Antrean Approval",
          icon: ClipboardCheck,
          badge:
            pendingApprovalCount > 0
              ? pendingApprovalCount
              : undefined,
          badgeTone: "rose",
        },
        {
          href: "/dashboard/ai",
          label: "BhaskaraBOT AI",
          icon: Sparkles,
          badge: "AI",
          badgeTone: "indigo",
        },
      ],
    },
    {
      title: "BUSINESS DEVELOPMENT",
      items: [
        {
          href: "/dashboard/marketing",
          label: "Marketing & CRM",
          icon: Target,
        },
        {
          href: "/dashboard/marketing/tender",
          label: "Tender Management",
          icon: Gavel,
        },
        {
          href: "/dashboard/marketing/quotation",
          label: "Quotation & Commercial",
          icon: FileSpreadsheet,
        },
      ],
    },
    {
      title: "ENGINEERING",
      items: [
        {
          href: "/dashboard/estimator",
          label: "Estimator (BOQ/RAB/RAP)",
          icon: Calculator,
        },
        {
          href: "/dashboard/engineering",
          label: "Engineering",
          icon: Compass,
        },
      ],
    },
    {
      title: "PROJECT DELIVERY",
      items: [
        {
          href: "/dashboard/pm",
          label: "Project Management",
          icon: Briefcase,
        },
        {
          href: "/dashboard/site-operations",
          label: "Site Operations",
          icon: ClipboardList,
        },
        {
          href: "/dashboard/k3l",
          label: "K3L & SMKK",
          icon: HardHat,
        },
        {
          href: "/dashboard/documents",
          label: "Document Control",
          icon: FolderKanban,
        },
      ],
    },
    {
      title: "SUPPLY CHAIN",
      items: [
        {
          label: "Purchasing & Procurement",
          icon: ShoppingCart,
          children: [
            {
              href: "/dashboard/purchasing",
              label: "Dashboard Purchasing",
              icon: LayoutDashboard,
            },
            {
              href: "/dashboard/purchasing/mr",
              label: "Material Request (MR)",
              icon: ClipboardList,
            },
            {
              href: "/dashboard/purchasing/pr",
              label: "Purchase Requisition (PR)",
              icon: FileSearch,
              comingSoon: true,
            },
            {
              href: "/dashboard/purchasing/rfq",
              label: "RFQ",
              icon: Send,
              comingSoon: true,
            },
            {
              href: "/dashboard/purchasing/comparison",
              label: "Vendor Comparison",
              icon: GitCompare,
              comingSoon: true,
            },
            {
              href: "/dashboard/purchasing/po",
              label: "Purchase Order (PO)",
              icon: FileText,
            },
            {
              href: "/dashboard/logistik?view=monitoring",
              label: "Delivery Monitoring",
              icon: Truck,
            },
            {
              href: "/dashboard/logistik?view=gr",
              label: "Goods Receipt (GR)",
              icon: Package,
            },
            {
              href: "/dashboard/purchasing/invoices",
              label: "Invoice Verification",
              icon: BadgeCheck,
              comingSoon: true,
            },
            {
              href: "/dashboard/purchasing/vendors",
              label: "Vendor Management",
              icon: Building2,
            },
            {
              href: "/dashboard/purchasing/reports",
              label: "Purchasing Reports",
              icon: BarChart3,
              comingSoon: true,
            },
          ],
        },
        {
          href: "/dashboard/purchasing/items",
          label: "Item Master",
          icon: PackagePlus,
        },
        {
          href: "/dashboard/warehouse",
          label: "Warehouse",
          icon: Warehouse,
          comingSoon: true,
        },
      ],
    },
    {
      title: "FINANCE & ACCOUNTING",
      items: [
        {
          label: "Finance",
          icon: Wallet,
          children: [
            {
              href: "/dashboard/finance",
              label: "Finance Overview",
              icon: LayoutDashboard,
            },
            {
              href: "/dashboard/finance/kas-bank",
              label: "Kas & Bank",
              icon: Banknote,
            },
            {
              href: "/dashboard/finance/piutang",
              label: "Piutang (AR) & Retensi",
              icon: ArrowLeftRight,
            },
            {
              href: "/dashboard/finance/hutang",
              label: "Hutang (AP) & Rencana Bayar",
              icon: FileCheck2,
            },
          ],
        },
        {
          label: "Accounting",
          icon: BookOpen,
          children: [
            {
              href: "/dashboard/accounting",
              label: "Accounting Overview",
              icon: LayoutDashboard,
            },
            {
              href: "/dashboard/accounting/jurnal",
              label: "Jurnal & Buku Besar",
              icon: Scale,
            },
            {
              href: "/dashboard/accounting/aset",
              label: "Aset Tetap & Penyusutan",
              icon: Package,
            },
            {
              href: "/dashboard/accounting/laporan",
              label: "Laporan SAK EP",
              icon: Landmark,
            },
          ],
        },
        {
          href: "/dashboard/tax",
          label: "Tax",
          icon: Receipt,
        },
      ],
    },
    {
      title: "HUMAN RESOURCES",
      items: [
        {
          label: "HR Management",
          icon: Users,
          children: [
            {
              href: "/dashboard/payroll/karyawan",
              label: "Data Karyawan",
              icon: Users,
            },
            {
              href: "/dashboard/payroll/absensi",
              label: "Absensi",
              icon: CalendarCheck,
            },
            {
              href: "/dashboard/payroll/kasbon",
              label: "Kasbon",
              icon: HandCoins,
            },
          ],
        },
        {
          label: "Payroll",
          icon: ShieldCheck,
          children: [
            {
              href: "/dashboard/payroll",
              label: "Payroll Overview",
              icon: LayoutDashboard,
            },
            {
              href: "/dashboard/payroll/generate",
              label: "Generate Payroll",
              icon: FileText,
            },
          ],
        },
      ],
    },
    {
      title: "ADMINISTRATION",
      items: [
        {
          href: "/dashboard/admin/users",
          label: "User Management",
          icon: UserCog,
        },
        {
          href: "/dashboard/admin/settings",
          label: "System Settings",
          icon: Settings,
        },
      ],
    },
  ];
}

function badgeClass(
  tone: NavLinkItem["badgeTone"] = "slate"
) {
  if (tone === "rose") {
    return "bg-rose-50 text-rose-700 ring-1 ring-rose-200";
  }

  if (tone === "indigo") {
    return "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200";
  }

  return "bg-slate-100 text-slate-600";
}

export default function Sidebar({
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
  pendingApprovalCount = 0,
}: SidebarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const sections = buildSections(pendingApprovalCount);

  const [openGroups, setOpenGroups] = useState<
    Record<string, boolean>
  >({});

  const isActive = (href?: string) => {
    if (!href) return false;

    const [path, query] = href.split("?");

    if (EXACT_MATCH_ROUTES.has(path)) {
      if (pathname !== path) return false;
    } else {
      if (
        pathname !== path &&
        !pathname.startsWith(`${path}/`)
      ) {
        return false;
      }
    }

    if (query) {
      const params = new URLSearchParams(query);

      for (const [key, value] of params.entries()) {
        if (searchParams.get(key) !== value) {
          return false;
        }
      }
    }

    return true;
  };

  const toggleGroup = (
    label: string,
    currentlyOpen: boolean
  ) => {
    setOpenGroups((prev) => ({
      ...prev,
      [label]: !currentlyOpen,
    }));
  };

  const navContent = (isMobileDrawer: boolean) => {
    const mini = collapsed && !isMobileDrawer;

    return (
      <div className="flex h-full flex-col bg-white">
        {/* BRAND */}
        <div className="flex h-[72px] items-center justify-between border-b border-slate-200 px-4">
          <Link
            href="/dashboard"
            onClick={onCloseMobile}
            className={`flex items-center gap-3 overflow-hidden ${
              mini ? "mx-auto" : ""
            }`}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
              <Building2 className="h-5 w-5" />
            </div>

            {!mini && (
              <div className="min-w-0">
                <p className="truncate text-[10px] font-semibold uppercase tracking-[0.2em] text-indigo-600">
                  BHASKARA OS
                </p>
                <h2 className="truncate text-sm font-bold text-slate-900">
                  Bhaskara Buana Mulya
                </h2>
              </div>
            )}
          </Link>

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Tutup menu"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            onToggleCollapse &&
            !mini && (
              <button
                type="button"
                onClick={onToggleCollapse}
                title="Perkecil sidebar"
                aria-label="Perkecil sidebar"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            )
          )}
        </div>

        {mini && onToggleCollapse && (
          <div className="flex justify-center border-b border-slate-100 py-2">
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Perluas sidebar"
              aria-label="Perluas sidebar"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* NAV */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4 text-sm">
          {sections.map((section) => (
            <div key={section.title}>
              {!mini && (
                <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  {section.title}
                </p>
              )}

              <div className="space-y-0.5">
                {section.items.map((item) => {
                  // SINGLE LINK
                  if ("href" in item) {
                    const Icon = item.icon;
                    const active = isActive(item.href);

                    const className = `group flex items-center rounded-xl transition ${
                      mini
                        ? "justify-center p-2.5"
                        : "justify-between gap-2.5 px-3 py-2"
                    } ${
                      item.comingSoon
                        ? "cursor-not-allowed text-slate-400"
                        : active
                          ? "bg-slate-900 font-medium text-white shadow-sm"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`;

                    const content = (
                      <>
                        <span className="flex min-w-0 items-center gap-2.5">
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              active && !item.comingSoon
                                ? "text-white"
                                : "text-slate-400"
                            }`}
                          />
                          {!mini && (
                            <span className="truncate">
                              {item.label}
                            </span>
                          )}
                        </span>

                        {!mini && item.comingSoon && (
                          <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[9px] font-semibold text-slate-500">
                            Segera
                          </span>
                        )}

                        {!mini &&
                          !item.comingSoon &&
                          item.badge !== undefined && (
                            <span
                              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                active
                                  ? "bg-white/20 text-white"
                                  : badgeClass(item.badgeTone)
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                      </>
                    );

                    if (item.comingSoon) {
                      return (
                        <div
                          key={item.href}
                          title={
                            mini
                              ? `${item.label} - Segera`
                              : undefined
                          }
                          aria-disabled="true"
                          className={className}
                        >
                          {content}
                        </div>
                      );
                    }

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={onCloseMobile}
                        title={mini ? item.label : undefined}
                        className={className}
                      >
                        {content}
                      </Link>
                    );
                  }

                  // COLLAPSIBLE GROUP
                  const GroupIcon = item.icon;

                  const childActive = item.children.some(
                    (child) => isActive(child.href)
                  );

                  const isOpen =
                    openGroups[item.label] ?? childActive;

                  if (mini) {
                    return (
                      <Link
                        key={item.label}
                        href={item.children[0].href}
                        title={item.label}
                        className={`flex items-center justify-center rounded-xl p-2.5 transition ${
                          childActive
                            ? "bg-slate-900 text-white"
                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        }`}
                      >
                        <GroupIcon className="h-4 w-4" />
                      </Link>
                    );
                  }

                  return (
                    <div key={item.label}>
                      <button
                        type="button"
                        onClick={() =>
                          toggleGroup(item.label, isOpen)
                        }
                        aria-expanded={isOpen}
                        className={`group flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition ${
                          childActive
                            ? "font-semibold text-slate-900"
                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <GroupIcon
                            className={`h-4 w-4 shrink-0 ${
                              childActive
                                ? "text-slate-900"
                                : "text-slate-400 group-hover:text-slate-700"
                            }`}
                          />
                          <span className="truncate">
                            {item.label}
                          </span>
                        </span>

                        <ChevronDown
                          className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {isOpen && (
                        <div className="ml-5 mt-1 space-y-0.5 border-l border-slate-200 pl-2.5">
                          {item.children.map((child) => {
                            const ChildIcon = child.icon;
                            const active = isActive(child.href);

                            const childClass = `group/child flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[13px] transition ${
                              child.comingSoon
                                ? "cursor-not-allowed text-slate-400"
                                : active
                                  ? "bg-slate-900 font-medium text-white"
                                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                            }`;

                            const childContent = (
                              <>
                                <ChildIcon
                                  className={`h-3.5 w-3.5 shrink-0 ${
                                    active && !child.comingSoon
                                      ? "text-white"
                                      : "text-slate-400"
                                  }`}
                                />

                                <span className="min-w-0 flex-1 truncate">
                                  {child.label}
                                </span>

                                {child.comingSoon && (
                                  <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[9px] font-semibold text-slate-500">
                                    Segera
                                  </span>
                                )}
                              </>
                            );

                            if (child.comingSoon) {
                              return (
                                <div
                                  key={child.href}
                                  aria-disabled="true"
                                  className={childClass}
                                >
                                  {childContent}
                                </div>
                              );
                            }

                            return (
                              <Link
                                key={child.href}
                                href={child.href}
                                onClick={onCloseMobile}
                                className={childClass}
                              >
                                {childContent}
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* FOOTER */}
        <div className="border-t border-slate-200 p-3">
          {mini ? (
            <p className="text-center text-[10px] font-semibold text-slate-400">
              BB
            </p>
          ) : (
            <div className="rounded-xl bg-slate-50 px-3 py-2.5 ring-1 ring-slate-200/70">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-700">
                  ERP Bhaskara v2.0
                </span>

                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                  Live
                </span>
              </div>

              <p className="mt-0.5 text-[11px] text-slate-500">
                © {new Date().getFullYear()} PT Bhaskara Buana Mulya
              </p>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <aside
        className={`hidden shrink-0 border-r border-slate-200 transition-[width] duration-200 lg:sticky lg:top-0 lg:block lg:h-screen ${
          collapsed ? "lg:w-[76px]" : "lg:w-64"
        }`}
      >
        {navContent(false)}
      </aside>

      {/* MOBILE DRAWER */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={onCloseMobile}
          />

          <aside className="relative h-full w-72 max-w-[85vw] border-r border-slate-200 shadow-2xl">
            {navContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
