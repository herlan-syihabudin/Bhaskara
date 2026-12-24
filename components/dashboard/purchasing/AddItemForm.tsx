"use client";

import { FormEvent, useMemo, useState } from "react";
import { Loader2, Plus, RotateCcw, Sparkles } from "lucide-react";
import {
  buildItemMasterCode,
  CATEGORY_COA_RECOMMENDATION,
  COST_CODES,
  ITEM_CATEGORIES,
  ITEM_STATUSES,
  ITEM_TYPES,
  ITEM_UNITS,
  recommendItemClassification,
  type ItemCategory,
  type ItemStatus,
  type ItemType,
} from "@/lib/purchasing/itemMasterRules";

export function AddItemForm() {
  const [namaItem, setNamaItem] = useState("");
  const [jenisOverride, setJenisOverride] = useState<ItemType | "">("");
  const [kategoriOverride, setKategoriOverride] = useState<ItemCategory | "">("");

  const [spesifikasi, setSpesifikasi] = useState("");
  const [brand, setBrand] = useState("");
  const [satuanUtama, setSatuanUtama] = useState(ITEM_UNITS[0] ?? "");
  const [satuanPembelian, setSatuanPembelian] = useState("");

  const [estimasiHargaStandar, setEstimasiHargaStandar] = useState("");
  const [catatanHarga, setCatatanHarga] = useState("");

  const [costCodeDefault, setCostCodeDefault] = useState("");
  const [statusItem, setStatusItem] = useState<ItemStatus>("Pending Review");

  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const recommended = useMemo(
    () => recommendItemClassification(namaItem, spesifikasi),
    [namaItem, spesifikasi]
  );

  const jenisItem = jenisOverride || recommended.jenisItem;
  const kategori = kategoriOverride || recommended.kategori;
  const coaMapping = CATEGORY_COA_RECOMMENDATION[kategori] ?? "—";

  const kodePreview = jenisItem
    ? buildItemMasterCode(jenisItem, 0).replace(/\d+$/, "XXXX")
    : "AUTO";

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    let hargaNum: number | null = null;
    if (estimasiHargaStandar !== "") {
      hargaNum = Number(estimasiHargaStandar);
      if (!Number.isFinite(hargaNum)) {
        setFeedback({ type: "error", text: "Estimasi harga harus berupa angka." });
        return;
      }
    }

    const finalSatuanPembelian = satuanPembelian || satuanUtama;

    setLoading(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/purchasing/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          namaItem,
          jenisItem,
          kategori,
          spesifikasi,
          brand,
          satuanUtama,
          satuanPembelian: finalSatuanPembelian,
          estimasiHargaStandar: hargaNum,
          catatanHarga,
          costCodeDefault,
          coaMapping,
          statusItem,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Gagal menyimpan Item Master.",
        });
        return;
      }

      setFeedback({
        type: "success",
        text: `Tersimpan: ${data.kodeItem} · ${data.kategori} · COA ${data.coaMapping} (menunggu validasi Finance)`,
      });

      setNamaItem("");
      setJenisOverride("");
      setKategoriOverride("");
      setSpesifikasi("");
      setBrand("");
      setSatuanUtama(ITEM_UNITS[0] ?? "");
      setSatuanPembelian("");
      setEstimasiHargaStandar("");
      setCatatanHarga("");
      setCostCodeDefault("");
      setStatusItem("Pending Review");
    } catch {
      setFeedback({ type: "error", text: "Terjadi kesalahan jaringan." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {feedback && (
        <div
          aria-live="polite"
          className={`rounded-lg border px-3 py-2 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <fieldset disabled={loading} className="space-y-6">
        {/* ... section A, B, C, D sama, tapi ganti input classes konsisten ... */}
      </fieldset>

      <div className="flex items-center justify-end gap-3">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          {loading ? "Menyimpan..." : "Simpan Item Master"}
        </button>
      </div>
    </form>
  );
}
