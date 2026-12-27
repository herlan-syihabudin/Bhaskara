"use client";

import { useEffect, useMemo, useState } from "react";
import { Copy, Plus, Save, Send, Sparkles, Trash2 } from "lucide-react";

export type ProjectOption = {
  project_id: string;
  nama_proyek: string;
  status?: string;
};

export type CatalogItemOption = {
  kode_item: string;
  nama_item: string;
  jenis_item: string;
  kategori: string;
  spesifikasi: string;
  brand?: string;
  satuan_utama: string;
  satuan_pembelian?: string;
  is_po_ready?: boolean;
};

export type UnitOption = {
  unit_code: string;
  nama_satuan: string;
  kelompok: string;
  is_pupr_standard?: boolean;
};

export type UnitConversionOption = {
  kode_item: string;
  from_unit: string;
  to_unit: string;
  factor: number;
};

export type MrDraftItem = {
  id: string;
  kode_item: string;
  nama_item: string;
  spesifikasi: string;
  kategori: string;
  jenis_item: string;
  qty_mr: string;
  satuan: string;
  tgl_dibutuhkan_item: string;
  catatan_item: string;
  request_new_item: boolean;
};

function getTodayJakarta(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
}

function makeRowId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function normalizeUnitCode(raw: string, fallback = "BH"): string {
  const s = (raw || "").trim().toUpperCase();
  return s || fallback.toUpperCase();
}

function parsePositiveQty(raw: string): number {
  const n = Number(String(raw ?? "").trim().replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function emptyItem(defaultDate = "", defaultUnit = "BH"): MrDraftItem {
  return {
    id: makeRowId(),
    kode_item: "",
    nama_item: "",
    spesifikasi: "",
    kategori: "",
    jenis_item: "MATERIAL",
    qty_mr: "1",
    satuan: normalizeUnitCode(defaultUnit, "BH"),
    tgl_dibutuhkan_item: defaultDate,
    catatan_item: "",
    request_new_item: false,
  };
}

type Props = {
  projects: ProjectOption[];
  catalog: CatalogItemOption[];
  units: UnitOption[];
  conversions?: UnitConversionOption[];
  defaultRequester?: string;
  initialDuplicate?: {
    project_id: string;
    prioritas: string;
    tgl_dibutuhkan: string;
    catatan: string;
    items: Array<{
      kode_item?: string;
      nama_item: string;
      spesifikasi?: string;
      kategori?: string;
      jenis_item?: string;
      qty_mr: number;
      satuan: string;
      tgl_dibutuhkan_item?: string;
      catatan_item?: string;
    }>;
  } | null;
  onSuccess?: (result: { mr_id: string; status: string }) => void;
  onCancel?: () => void;
};

export function MrMultiItemForm({
  projects,
  catalog,
  units,
  conversions = [],
  defaultRequester = "",
  initialDuplicate = null,
  onSuccess,
  onCancel,
}: Props) {
  const today = getTodayJakarta();
  const fallbackUnit = normalizeUnitCode(units[0]?.unit_code || "BH", "BH");

  const [projectId, setProjectId] = useState(initialDuplicate?.project_id || "");
  const [projectFilter, setProjectFilter] = useState("");
  const [tanggal, setTanggal] = useState(today);
  const [prioritas, setPrioritas] = useState(
    initialDuplicate?.prioritas || "NORMAL"
  );
  const [requester, setRequester] = useState(defaultRequester);
  const [tglDibutuhkan, setTglDibutuhkan] = useState(
    initialDuplicate?.tgl_dibutuhkan || ""
  );
  const [fileUrl, setFileUrl] = useState("");
  const [catatan, setCatatan] = useState(initialDuplicate?.catatan || "");

  const [itemFilters, setItemFilters] = useState<Record<string, string>>({});

  const [items, setItems] = useState<MrDraftItem[]>(() => {
    if (initialDuplicate?.items?.length) {
      return initialDuplicate.items.map((it) => ({
        id: makeRowId(),
        kode_item: it.kode_item || "",
        nama_item: it.nama_item,
        spesifikasi: it.spesifikasi || "",
        kategori: it.kategori || "",
        jenis_item: it.jenis_item || "MATERIAL",
        qty_mr: String(it.qty_mr > 0 ? it.qty_mr : 1),
        satuan: normalizeUnitCode(it.satuan || fallbackUnit, fallbackUnit),
        tgl_dibutuhkan_item: it.tgl_dibutuhkan_item || "",
        catatan_item: it.catatan_item || "",
        request_new_item: !it.kode_item,
      }));
    }
    return [emptyItem("", fallbackUnit)];
  });

  const [submitting, setSubmitting] = useState<"DRAFT" | "SUBMIT" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    if (defaultRequester && !requester.trim()) {
      setRequester(defaultRequester);
    }
  }, [defaultRequester, requester]);

  const filteredProjects = useMemo(() => {
    const q = projectFilter.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.nama_proyek.toLowerCase().includes(q) ||
        p.project_id.toLowerCase().includes(q)
    );
  }, [projects, projectFilter]);

  function updateItem(id: string, patch: Partial<MrDraftItem>) {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, ...patch } : it))
    );
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((x) => x.id !== id));
    setItemFilters((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }

  function duplicateItem(id: string) {
    setItems((prev) => {
      const idx = prev.findIndex((it) => it.id === id);
      if (idx === -1) return prev;
      const source = prev[idx];
      const copy: MrDraftItem = {
        ...source,
        id: makeRowId(),
        catatan_item: source.catatan_item
          ? `${source.catatan_item} (salinan)`
          : "",
      };
      const next = [...prev];
      next.splice(idx + 1, 0, copy);
      return next;
    });
  }

  function selectCatalogItem(rowId: string, cat: CatalogItemOption) {
    const defaultSatuan = normalizeUnitCode(
      cat.satuan_pembelian || cat.satuan_utama || fallbackUnit,
      fallbackUnit
    );
    updateItem(rowId, {
      kode_item: cat.kode_item,
      nama_item: cat.nama_item,
      spesifikasi: cat.spesifikasi || "",
      kategori: cat.kategori || "",
      jenis_item: cat.jenis_item || "MATERIAL",
      satuan: defaultSatuan,
      request_new_item: false,
    });
  }

  function allowedUnitsForItem(kodeItem: string): UnitOption[] {
    if (!kodeItem) return units;
    const convUnits = new Set<string>();
    for (const c of conversions) {
      if (c.kode_item.toUpperCase() === kodeItem.toUpperCase()) {
        convUnits.add(c.from_unit.toUpperCase());
        convUnits.add(c.to_unit.toUpperCase());
      }
    }
    const cat = catalog.find(
      (x) => x.kode_item.toUpperCase() === kodeItem.toUpperCase()
    );
    if (cat?.satuan_utama) convUnits.add(cat.satuan_utama.toUpperCase());
    if (cat?.satuan_pembelian) convUnits.add(cat.satuan_pembelian.toUpperCase());

    if (convUnits.size === 0) return units;
    const matched = units.filter((u) => convUnits.has(u.unit_code.toUpperCase()));
    return matched.length > 0 ? matched : units;
  }

  function getConversionHint(kodeItem: string, satuan: string): string | null {
    if (!kodeItem || !satuan) return null;
    const code = kodeItem.toUpperCase();
    const unit = satuan.toUpperCase();

    const forward = conversions.find(
      (c) =>
        c.kode_item.toUpperCase() === code &&
        c.from_unit.toUpperCase() === unit
    );
    if (forward) {
      return `1 ${forward.from_unit.toUpperCase()} = ${forward.factor} ${forward.to_unit.toUpperCase()}`;
    }

    const reverse = conversions.find(
      (c) =>
        c.kode_item.toUpperCase() === code &&
        c.to_unit.toUpperCase() === unit &&
        c.factor > 0
    );
    if (reverse) {
      const inv = Number((1 / reverse.factor).toFixed(4));
      return `1 ${reverse.to_unit.toUpperCase()} ≈ ${inv} ${reverse.from_unit.toUpperCase()}`;
    }
    return null;
  }

  async function handleSave(action: "DRAFT" | "SUBMIT") {
    setError(null);
    setInfo(null);

    if (!projectId) {
      setError("Pilih nama proyek terlebih dahulu.");
      return;
    }
    if (action === "SUBMIT" && !requester.trim()) {
      setError("Nama requester wajib diisi sebelum mengajukan MR.");
      return;
    }
    if (
      action === "SUBMIT" &&
      items.some(
        (i) =>
          !i.nama_item.trim() ||
          parsePositiveQty(i.qty_mr) <= 0 ||
          !i.satuan.trim()
      )
    ) {
      setError("Pastikan setiap item memiliki nama, qty > 0, dan satuan baku.");
      return;
    }
    if (action === "DRAFT" && items.every((i) => !i.nama_item.trim())) {
      setError("Isi minimal satu nama item untuk menyimpan draft.");
      return;
    }

    const requestId = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

    setSubmitting(action);
    try {
      const res = await fetch("/api/purchasing/mr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          request_id: requestId,
          project_id: projectId,
          tanggal,
          prioritas,
          action,
          requester: requester.trim(),
          tgl_dibutuhkan: tglDibutuhkan,
          file_url: fileUrl.trim(),
          catatan: catatan.trim(),
          items: items.map((it) => {
            const isNew = it.request_new_item || !it.kode_item.trim();
            return {
              kode_item: isNew ? "" : it.kode_item.trim(),
              nama_item: it.nama_item.trim(),
              spesifikasi: it.spesifikasi.trim(),
              kategori: it.kategori.trim(),
              jenis_item: it.jenis_item,
              qty_mr: parsePositiveQty(it.qty_mr),
              satuan: normalizeUnitCode(it.satuan, fallbackUnit),
              tgl_dibutuhkan_item: it.tgl_dibutuhkan_item || tglDibutuhkan,
              catatan_item: it.catatan_item.trim(),
              request_new_item: isNew,
            };
          }),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json?.error || "Gagal menyimpan MR.");
      }

      const savedStatus =
        json.status || (action === "DRAFT" ? "DRAFT" : "PENDING_REVIEW");
      setInfo(
        action === "DRAFT"
          ? `Draft ${json.mr_id} tersimpan (${json.items_count ?? items.length} baris, belum dikirim ke approval).`
          : `MR ${json.mr_id} berhasil diajukan (${json.items_count ?? items.length} baris).`
      );
      onSuccess?.({ mr_id: json.mr_id, status: savedStatus });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setSubmitting(null);
    }
  }

  const hasNewItemRequest = items.some(
    (it) => it.request_new_item || !it.kode_item.trim()
  );

  return (
    <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Ajukan Material Request (Multi-Item)
          </h2>
          <p className="text-xs text-slate-500">
            Simpan Draft tidak mengirim ke approval. Setelah submit, perubahan harus melalui revisi dengan audit trail.
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
          Total {items.length} item
        </span>
      </div>

      {hasNewItemRequest && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
          Item baru / belum terhubung Master Item akan ditandai{" "}
          <span className="font-semibold">PENDING_MASTER_ITEM</span> dan menunggu review Master Item.
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
          {error}
        </div>
      )}
      {info && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          {info}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <div className="space-y-1.5 md:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-semibold text-slate-700">
              Nama Proyek *
            </label>
            <input
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
              placeholder="Filter proyek..."
              className="w-44 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] text-slate-700 focus:border-slate-900 focus:outline-none"
            />
          </div>
          <select
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          >
            <option value="">-- Pilih Proyek --</option>
            {filteredProjects.map((p) => (
              <option key={p.project_id} value={p.project_id}>
                {p.nama_proyek} ({p.project_id})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Tanggal MR *
          </label>
          <input
            type="date"
            value={tanggal}
            onChange={(e) => setTanggal(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Prioritas *
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {["LOW", "NORMAL", "URGENT"].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPrioritas(p)}
                className={`rounded-xl border py-2 text-xs font-semibold transition ${
                  prioritas === p
                    ? p === "URGENT"
                      ? "border-rose-600 bg-rose-600 text-white"
                      : "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Requester *
          </label>
          <input
            value={requester}
            onChange={(e) => setRequester(e.target.value)}
            placeholder="Nama pemohon"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Tanggal Dibutuhkan (Default)
          </label>
          <input
            type="date"
            value={tglDibutuhkan}
            onChange={(e) => setTglDibutuhkan(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">
            Daftar Item Kebutuhan
          </h3>
          <button
            type="button"
            onClick={() =>
              setItems((prev) => [
                ...prev,
                emptyItem(tglDibutuhkan, fallbackUnit),
              ])
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Item
          </button>
        </div>

        {items.map((it, idx) => {
          const itemQuery = (itemFilters[it.id] || "").trim().toLowerCase();
          const filteredCatalog = itemQuery
            ? catalog.filter(
                (c) =>
                  c.nama_item.toLowerCase().includes(itemQuery) ||
                  c.kode_item.toLowerCase().includes(itemQuery) ||
                  c.spesifikasi.toLowerCase().includes(itemQuery) ||
                  c.kategori.toLowerCase().includes(itemQuery) ||
                  (c.brand || "").toLowerCase().includes(itemQuery)
              )
            : catalog;
          const pickedCatalog = catalog.find(
            (c) => c.kode_item.toUpperCase() === it.kode_item.toUpperCase()
          );
          const unitChoices = allowedUnitsForItem(it.kode_item);
          const convHint = getConversionHint(it.kode_item, it.satuan);

          return (
            <div
              key={it.id}
              className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/40 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                    Item {String(idx + 1).padStart(2, "0")}
                  </span>
                  {it.kode_item && !it.request_new_item ? (
                    <span className="rounded-lg bg-indigo-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-200">
                      {it.kode_item}
                    </span>
                  ) : (
                    <span className="rounded-lg bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
                      PENDING_MASTER_ITEM
                    </span>
                  )}
                  {pickedCatalog && pickedCatalog.is_po_ready === false && (
                    <span className="rounded-lg bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700 ring-1 ring-rose-200">
                      Belum Siap PO
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-slate-600">
                    <input
                      type="checkbox"
                      checked={it.request_new_item}
                      onChange={(e) =>
                        updateItem(it.id, {
                          request_new_item: e.target.checked,
                          kode_item: e.target.checked ? "" : it.kode_item,
                        })
                      }
                      className="rounded border-slate-300"
                    />
                    <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                    Ajukan Item Baru
                  </label>

                  <button
                    type="button"
                    onClick={() => duplicateItem(it.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:underline"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Duplikat
                  </button>

                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem(it.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </button>
                  )}
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-12">
                <div className="space-y-1 md:col-span-5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-[11px] font-semibold text-slate-700">
                      {it.request_new_item ? "Nama Item Baru *" : "Master Item *"}
                    </label>
                    {!it.request_new_item && (
                      <input
                        value={itemFilters[it.id] || ""}
                        onChange={(e) =>
                          setItemFilters((prev) => ({
                            ...prev,
                            [it.id]: e.target.value,
                          }))
                        }
                        placeholder="Cari kode/nama/spec/kat..."
                        className="w-36 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] text-slate-700 focus:border-slate-900 focus:outline-none"
                      />
                    )}
                  </div>

                  {it.request_new_item ? (
                    <input
                      value={it.nama_item}
                      onChange={(e) =>
                        updateItem(it.id, {
                          nama_item: e.target.value,
                          kode_item: "",
                        })
                      }
                      placeholder="Ketik nama item baru..."
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                    />
                  ) : (
                    <select
                      value={it.kode_item}
                      onChange={(e) => {
                        const picked = catalog.find(
                          (c) => c.kode_item === e.target.value
                        );
                        if (picked) {
                          selectCatalogItem(it.id, picked);
                        } else {
                          updateItem(it.id, { kode_item: "", nama_item: "" });
                        }
                      }}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                    >
                      <option value="">-- Pilih dari Master Item --</option>
                      {filteredCatalog.map((cat) => (
                        <option key={cat.kode_item} value={cat.kode_item}>
                          {cat.nama_item} ({cat.kode_item})
                          {cat.kategori ? ` · ${cat.kategori}` : ""}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="md:col-span-3">
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                    Spesifikasi
                  </label>
                  <input
                    value={it.spesifikasi}
                    onChange={(e) =>
                      updateItem(it.id, { spesifikasi: e.target.value })
                    }
                    placeholder="Otomatis dari Master Item"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                    Qty *
                  </label>
                  <input
                    type="number"
                    min="0.01"
                    step="any"
                    value={it.qty_mr}
                    onChange={(e) =>
                      updateItem(it.id, { qty_mr: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                    Satuan Izin *
                  </label>
                  <select
                    value={normalizeUnitCode(it.satuan, fallbackUnit)}
                    onChange={(e) =>
                      updateItem(it.id, {
                        satuan: normalizeUnitCode(e.target.value, fallbackUnit),
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                  >
                    {unitChoices.map((u) => {
                      const code = normalizeUnitCode(u.unit_code, fallbackUnit);
                      return (
                        <option key={code} value={code}>
                          {code} — {u.nama_satuan}
                          {u.is_pupr_standard ? " (PUPR)" : ""}
                        </option>
                      );
                    })}
                  </select>
                  {convHint && (
                    <p className="mt-1 text-[10px] text-slate-500">{convHint}</p>
                  )}
                </div>

                <div className="md:col-span-4">
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                    Tgl Dibutuhkan Item (Opsional)
                  </label>
                  <input
                    type="date"
                    value={it.tgl_dibutuhkan_item}
                    onChange={(e) =>
                      updateItem(it.id, { tgl_dibutuhkan_item: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                </div>

                <div className="md:col-span-8">
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                    Catatan Item
                  </label>
                  <input
                    value={it.catatan_item}
                    onChange={(e) =>
                      updateItem(it.id, { catatan_item: e.target.value })
                    }
                    placeholder="Opsional (mis. area kerja, konversi roll/batang)"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Link Lampiran / File URL
          </label>
          <input
            value={fileUrl}
            onChange={(e) => setFileUrl(e.target.value)}
            placeholder="https://..."
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Catatan Umum
          </label>
          <input
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            placeholder="Keterangan tambahan permintaan"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Batal
          </button>
        )}
        <button
          type="button"
          disabled={submitting !== null}
          onClick={() => void handleSave("DRAFT")}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
        >
          <Save className="h-3.5 w-3.5" />
          {submitting === "DRAFT" ? "Menyimpan..." : "Simpan Draft"}
        </button>
        <button
          type="button"
          disabled={submitting !== null}
          onClick={() => void handleSave("SUBMIT")}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5" />
          {submitting === "SUBMIT" ? "Mengajukan..." : "Ajukan MR"}
        </button>
      </div>
    </div>
  );
}
