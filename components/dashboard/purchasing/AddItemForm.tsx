"use client";

import { FormEvent, useMemo, useState } from "react";
import { Loader2, Plus, RotateCcw, Sparkles, X } from "lucide-react";
import {
  buildItemMasterCode,
  calculateEffectivePpnPrice,
  CATEGORY_COA_RECOMMENDATION,
  CATEGORY_DEFAULT_TYPE,
  COST_CODES,
  EFFECTIVE_PPN_RATE,
  ITEM_CATEGORIES,
  ITEM_TYPES,
  ITEM_UNITS,
  recommendItemClassification,
  type ItemCategory,
  type ItemType,
  type PriceTaxMode,
} from "@/lib/purchasing/itemMasterRules";

const INPUT_CLASS =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none";

function formatRp(val: number | null) {
  if (val === null || !Number.isFinite(val)) return "—";
  return `Rp${Math.round(val).toLocaleString("id-ID")}`;
}

const PPN_PERCENT = (EFFECTIVE_PPN_RATE * 100).toFixed(0);

export function AddItemForm({ onSuccess }: { onSuccess?: () => void }) {
  const [namaItem, setNamaItem] = useState("");
  const [jenisOverride, setJenisOverride] = useState<ItemType | "">("");
  const [kategoriOverride, setKategoriOverride] = useState<ItemCategory | "">("");

  const [spesifikasi, setSpesifikasi] = useState("");
  const [brand, setBrand] = useState("");
  const [satuanUtama, setSatuanUtama] = useState(ITEM_UNITS[0] ?? "unit");
  const [satuanPembelian, setSatuanPembelian] = useState("");

  const [priceTaxMode, setPriceTaxMode] = useState<PriceTaxMode>("EXCLUDE_PPN");
  const [hargaInput, setHargaInput] = useState("");
  const [catatanHarga, setCatatanHarga] = useState("");

  const [costCodeDefault, setCostCodeDefault] = useState("");

  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const recommended = useMemo(
    () => recommendItemClassification(namaItem, spesifikasi),
    [namaItem, spesifikasi]
  );

  const kategori: ItemCategory = kategoriOverride || recommended.kategori;
  const jenisItem: ItemType =
    jenisOverride ||
    (kategoriOverride
      ? CATEGORY_DEFAULT_TYPE[kategoriOverride]
      : recommended.jenisItem);

  const coaMapping = CATEGORY_COA_RECOMMENDATION[kategori] ?? "";
  const kodePreview = jenisItem
    ? buildItemMasterCode(jenisItem, 1).replace(/-\d+$/, "-XXXX")
    : "AUTO";

  const parsedPrice = useMemo(() => {
    const raw = hargaInput.trim();
    if (raw === "") return null;
    const cleaned = raw.replace(/\./g, "").replace(",", ".");
    const n = Number(cleaned);
    return Number.isFinite(n) && n >= 0 ? n : NaN;
  }, [hargaInput]);

  const calc = useMemo(
    () =>
      calculateEffectivePpnPrice(
        Number.isNaN(parsedPrice) ? null : parsedPrice,
        priceTaxMode,
        EFFECTIVE_PPN_RATE
      ),
    [parsedPrice, priceTaxMode]
  );

  function resetForm() {
    setNamaItem("");
    setJenisOverride("");
    setKategoriOverride("");
    setSpesifikasi("");
    setBrand("");
    setSatuanUtama(ITEM_UNITS[0] ?? "unit");
    setSatuanPembelian("");
    setPriceTaxMode("EXCLUDE_PPN");
    setHargaInput("");
    setCatatanHarga("");
    setCostCodeDefault("");
    setFeedback(null);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (Number.isNaN(parsedPrice)) {
      setFeedback({
        type: "error",
        text: "Estimasi harga harus berupa angka 0 atau lebih.",
      });
      return;
    }

    const finalSatuanPembelian = satuanPembelian || satuanUtama;
    const hargaDasarRounded =
      calc.hargaDasar === null ? null : Math.round(calc.hargaDasar);
    const includePpnRounded =
      calc.totalIncludePpn === null ? null : Math.round(calc.totalIncludePpn);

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
          estimasiHargaStandar: hargaDasarRounded,
          estimasiHargaIncludePpn: includePpnRounded,
          ppnEfektifPersen: EFFECTIVE_PPN_RATE * 100,
          perlakuanHarga: priceTaxMode,
          catatanHarga,
          costCodeDefault,
          coaMapping,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (res.status === 409 && data?.duplicate) {
          setFeedback({
            type: "error",
            text: `${data.error || "Item duplikat terdeteksi."} (${data.duplicate.kodeItem})`,
          });
          return;
        }
        setFeedback({
          type: "error",
          text: data.error || "Gagal menyimpan Item Master.",
        });
        return;
      }

      setFeedback({
        type: "success",
        text: `Tersimpan: ${data.kodeItem} · ${data.kategori} · COA ${data.coaMapping} (status: ${data.statusItem})`,
      });

      setNamaItem("");
      setJenisOverride("");
      setKategoriOverride("");
      setSpesifikasi("");
      setBrand("");
      setSatuanUtama(ITEM_UNITS[0] ?? "unit");
      setSatuanPembelian("");
      setPriceTaxMode("EXCLUDE_PPN");
      setHargaInput("");
      setCatatanHarga("");
      setCostCodeDefault("");

      onSuccess?.();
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
          className={`flex items-start justify-between gap-3 rounded-lg border px-3 py-2 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Tutup notifikasi"
            className="shrink-0 rounded p-0.5 opacity-70 hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <fieldset disabled={loading} className="space-y-6">
        {/* A. IDENTITAS ITEM */}
        <section className="space-y-3 rounded-lg border border-slate-200 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                A. IDENTITAS ITEM
              </h2>
              <p className="text-[11px] text-slate-500">
                Rekomendasi sistem:{" "}
                <span className="font-medium">{recommended.kategori}</span>
              </p>
            </div>
            {(jenisOverride || kategoriOverride) && (
              <button
                type="button"
                onClick={() => {
                  setJenisOverride("");
                  setKategoriOverride("");
                }}
                className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Rekomendasi
              </button>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Kode Item
              </label>
              <input
                readOnly
                value={`${kodePreview} (Otomatis)`}
                title="Kode final dibuat otomatis saat simpan"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Nama Item *
              </label>
              <input
                required
                autoFocus
                placeholder="mis. Besi Beton Ulir D13"
                value={namaItem}
                onChange={(e) => setNamaItem(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Jenis Item *
              </label>
              <select
                required
                value={jenisItem}
                onChange={(e) => setJenisOverride(e.target.value as ItemType)}
                className={INPUT_CLASS}
              >
                {ITEM_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Kategori *
              </label>
              <select
                required
                value={kategori}
                onChange={(e) => {
                  setKategoriOverride(e.target.value as ItemCategory);
                  setJenisOverride("");
                }}
                className={INPUT_CLASS}
              >
                {ITEM_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* B. SPESIFIKASI ITEM */}
        <section className="space-y-3 rounded-lg border border-slate-200 p-4">
          <h2 className="text-sm font-semibold text-slate-900">
            B. SPESIFIKASI ITEM
          </h2>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Spesifikasi / Deskripsi Teknis *
            </label>
            <textarea
              required
              rows={2}
              placeholder="mis. BJTS 420, panjang 12 meter"
              value={spesifikasi}
              onChange={(e) => setSpesifikasi(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Brand / Merek
              </label>
              <input
                placeholder="Opsional"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Satuan Utama *
              </label>
              <select
                required
                value={satuanUtama}
                onChange={(e) => setSatuanUtama(e.target.value)}
                className={INPUT_CLASS}
              >
                {ITEM_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Satuan Pembelian
              </label>
              <select
                value={satuanPembelian}
                onChange={(e) => setSatuanPembelian(e.target.value)}
                className={INPUT_CLASS}
              >
                <option value="">Sama dengan satuan utama</option>
                {ITEM_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* C. REFERENSI HARGA */}
        <section className="space-y-3 rounded-lg border border-slate-200 p-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              C. REFERENSI HARGA
            </h2>
            <p className="text-[11px] text-slate-500">
              Hanya referensi harga. Harga transaksi aktual mengikuti penawaran
              vendor dan PO.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Harga yang dimasukkan (Rp)
              </label>
              <input
                type="text"
                inputMode="numeric"
                placeholder="mis. 1000000 atau 1110000"
                value={hargaInput}
                onChange={(e) => setHargaInput(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Perlakuan Harga
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPriceTaxMode("EXCLUDE_PPN")}
                  className={`rounded-lg border px-3 py-2 text-left text-xs ${
                    priceTaxMode === "EXCLUDE_PPN"
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-300 bg-white text-slate-700"
                  }`}
                >
                  <div className="font-semibold">Exclude PPN</div>
                  <div className="opacity-80">Sebelum PPN</div>
                </button>
                <button
                  type="button"
                  onClick={() => setPriceTaxMode("INCLUDE_PPN")}
                  className={`rounded-lg border px-3 py-2 text-left text-xs ${
                    priceTaxMode === "INCLUDE_PPN"
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-300 bg-white text-slate-700"
                  }`}
                >
                  <div className="font-semibold">Include PPN</div>
                  <div className="opacity-80">Sudah termasuk PPN</div>
                </button>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50 text-xs">
            <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-100/70 px-3 py-1.5 font-semibold text-slate-700">
              <span>Komponen</span>
              <span className="text-right">Simulasi Perhitungan</span>
            </div>
            <div className="divide-y divide-slate-200">
              <div className="grid grid-cols-2 px-3 py-1.5">
                <span className="text-slate-600">Harga sebelum PPN</span>
                <span className="text-right font-medium text-slate-900">
                  {formatRp(calc.hargaDasar)}
                </span>
              </div>
              <div className="grid grid-cols-2 px-3 py-1.5">
                <span className="text-slate-600">
                  PPN efektif {PPN_PERCENT}%
                </span>
                <span className="text-right font-medium text-slate-900">
                  {formatRp(calc.ppn)}
                </span>
              </div>
              <div className="grid grid-cols-2 px-3 py-1.5">
                <span className="text-slate-600">Harga termasuk PPN</span>
                <span className="text-right font-semibold text-slate-900">
                  {formatRp(calc.totalIncludePpn)}
                </span>
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Catatan Harga
            </label>
            <input
              placeholder="Catatan referensi (bukan harga item final yang mengikat PO)"
              value={catatanHarga}
              onChange={(e) => setCatatanHarga(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </section>

        {/* D. KLASIFIKASI INTERNAL */}
        <section className="space-y-3 rounded-lg border border-slate-200 p-4">
          <h2 className="text-sm font-semibold text-slate-900">
            D. KLASIFIKASI INTERNAL
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Cost Code Default
              </label>
              <select
                value={costCodeDefault}
                onChange={(e) => setCostCodeDefault(e.target.value)}
                className={INPUT_CLASS}
              >
                <option value="">Pilih cost code (opsional)</option>
                {COST_CODES.map((cc) => (
                  <option key={cc} value={cc}>
                    {cc}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                COA Mapping
              </label>
              <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-800">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
                <span className="truncate">{coaMapping || "—"}</span>
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                Rekomendasi sistem, validasi Finance
              </p>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Status Item
              </label>
              <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800">
                Pending Review
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                Status awal ditentukan sistem dan menunggu pemeriksaan Finance.
              </p>
            </div>
          </div>
        </section>
      </fieldset>

      <div className="flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={resetForm}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RotateCcw className="h-4 w-4" />
          Reset Form
        </button>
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
