import { AddItemForm } from "@/components/dashboard/purchasing/AddItemForm";

export const dynamic = "force-dynamic";

export default function PurchasingItemsPage() {
  return (
    <main className="mx-auto max-w-2xl p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Tambah Item Purchasing</h1>
        <p className="text-sm text-gray-500">
          Data yang disubmit akan langsung tersimpan ke Google Sheets.
        </p>
      </div>

      <div className="rounded-lg border bg-white p-5 shadow-sm">
        <AddItemForm />
      </div>
    </main>
  );
}
