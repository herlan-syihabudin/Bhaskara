"use client";

import { useState, FormEvent } from "react";
import { Plus, Loader2 } from "lucide-react";

export function AddItemForm() {
  const [form, setForm] = useState({
    kodeProyek: "",
    namaItem: "",
    qty: "1",
    satuan: "unit",
    hargaSatuan: "0",
    pic: "",
    catatan: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) {
        setMessage({
          type: "error",
          text: data.error || "Gagal menyimpan item.",
        });
        return;
      }

      setMessage({
        type: "success",
        text: `Item tersimpan (${data.updatedRange || "OK"})`,
      });
      setForm((prev) => ({
        ...prev,
        namaItem: "",
        qty: "1",
        hargaSatuan: "0",
        catatan: "",
      }));
    } catch {
      setMessage({ type: "error", text: "Terjadi kesalahan jaringan." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 max-w-md">
      <input
        required
        placeholder="Kode Proyek (mis. PRJ-MWH)"
        value={form.kodeProyek}
        onChange={(e) => setForm({ ...form, kodeProyek: e.target.value })}
        className="w-full rounded-md border px-3 py-2 text-sm"
      />
      <input
        required
        placeholder="Nama Item"
        value={form.namaItem}
        onChange={(e) => setForm({ ...form, namaItem: e.target.value })}
        className="w-full rounded-md border px-3 py-2 text-sm"
      />
      <div className="grid grid-cols-2 gap-2">
        <input
          required
          type="number"
          step="any"
          min="0.01"
          placeholder="Qty"
          value={form.qty}
          onChange={(e) => setForm({ ...form, qty: e.target.value })}
          className="rounded-md border px-3 py-2 text-sm"
        />
        <input
          required
          placeholder="Satuan"
          value={form.satuan}
          onChange={(e) => setForm({ ...form, satuan: e.target.value })}
          className="rounded-md border px-3 py-2 text-sm"
        />
      </div>
      <input
        required
        type="number"
        min="0"
        placeholder="Harga Satuan"
        value={form.hargaSatuan}
        onChange={(e) => setForm({ ...form, hargaSatuan: e.target.value })}
        className="w-full rounded-md border px-3 py-2 text-sm"
      />
      <input
        required
        placeholder="PIC"
        value={form.pic}
        onChange={(e) => setForm({ ...form, pic: e.target.value })}
        className="w-full rounded-md border px-3 py-2 text-sm"
      />
      <input
        placeholder="Catatan (opsional)"
        value={form.catatan}
        onChange={(e) => setForm({ ...form, catatan: e.target.value })}
        className="w-full rounded-md border px-3 py-2 text-sm"
      />
      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-md bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Plus className="h-4 w-4" />
        )}
        {loading ? "Menyimpan..." : "Tambah Item"}
      </button>
      {message && (
        <p
          className={`text-sm ${
            message.type === "success" ? "text-green-600" : "text-red-600"
          }`}
        >
          {message.text}
        </p>
      )}
    </form>
  );
}
