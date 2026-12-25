"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, X } from "lucide-react";
import { AddItemForm } from "@/components/dashboard/purchasing/AddItemForm";
import { ItemMasterTable } from "@/components/dashboard/purchasing/ItemMasterTable";

const PURCHASING_TABS = [
  { href: "/dashboard/purchasing", label: "Overview" },
  { href: "/dashboard/purchasing/mr", label: "MR" },
  { href: "/dashboard/purchasing/po", label: "PO" },
  { href: "/dashboard/purchasing/vendors", label: "Vendors" },
  { href: "/dashboard/purchasing/items", label: "Master Item" },
];

export default function PurchasingItemsPage() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  function handleCreated() {
    setRefreshKey((k) => k + 1);
    setIsAddOpen(false);
    setToast("Item Master baru berhasil ditambahkan dan masuk antrean Pending Review.");
    setTimeout(() => setToast(null), 4000);
  }

  return (
    <main className="mx-auto max-w-6xl space-y-5 p-6">
      {/* Top Header + Primary CTA */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
            Supply Chain · Master Data
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">
            Master Item Purchasing
          </h1>
          <p className="text-sm text-slate-500">
            Kelola katalog item, validasi Finance, dan status aktif sebelum dipakai di MR/PO.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddOpen(true)}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          Tambah Item
        </button>
      </div>

      {/* Sub-navigation Tabs */}
      <nav
        aria-label="Navigasi Purchasing"
        className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1.5"
      >
        {PURCHASING_TABS.map((tab) => {
          const isActive = tab.href === "/dashboard/purchasing/items";
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                isActive
                  ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200"
                  : "text-slate-600 hover:bg-white/70 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800"
        >
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Tutup pesan"
            className="rounded p-1 hover:bg-emerald-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Main Content: Table First */}
      <ItemMasterTable refreshKey={refreshKey} />

      {/* Modal Tambah Item */}
      {isAddOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs sm:py-8"
          onClick={() => setIsAddOpen(false)}
        >
          <div
            className="relative w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Tambah Item Master Baru
                </h2>
                <p className="text-xs text-slate-500">
                  Kode item dibuat otomatis; status awal selalu <strong>Pending Review</strong>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                aria-label="Tutup modal"
                className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <AddItemForm onSuccess={handleCreated} />
          </div>
        </div>
      )}
    </main>
  );
}
