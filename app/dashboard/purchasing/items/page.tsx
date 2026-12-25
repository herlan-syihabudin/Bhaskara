"use client";

import { useState } from "react";
import { AddItemForm } from "@/components/dashboard/purchasing/AddItemForm";
import { ItemMasterTable } from "@/components/dashboard/purchasing/ItemMasterTable";

export default function PurchasingItemsPage() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">
          Master Item Purchasing
        </h1>
        <p className="text-sm text-slate-500">
          Daftarkan item baru ke <code>MASTER_ITEM</code>, lalu pantau validasi Finance dan status aktifnya.
        </p>
      </div>

      <ItemMasterTable refreshKey={refreshKey} />

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          Tambah Item Master Baru
        </h2>
        <div
          onSubmitCapture={() => {
            // beri jeda singkat agar tabel ikut refresh setelah POST sukses
            setTimeout(() => setRefreshKey((k) => k + 1), 800);
          }}
        >
          <AddItemForm />
        </div>
      </div>
    </main>
  );
}
