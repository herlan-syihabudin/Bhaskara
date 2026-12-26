"use client";

import { useMemo, useState } from "react";
import { Plus, Save, Send, Sparkles, Trash2 } from "lucide-react";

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

function emptyItem(defaultDate = ""): MrDraftItem {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    kode_item: "",
    nama_item: "",
    spesifikasi: "",
    kategori: "",
    jenis_item: "MATERIAL",
    qty_mr: "1",
    satuan: "bh",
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
  const today = new Date().toISOString().slice(0, 10);

  const [projectId, setProjectId] = useState(initialDuplicate?.project_id || "");
  const [projectQuery, setProjectQuery] = useState("");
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

  const [items, setItems] = useState<MrDraftItem[]>(() => {
    if (initialDuplicate?.items?.length) {
      return initialDuplicate.items.map((it) => ({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        kode_item: it.kode_item || "",
        nama_item: it.nama_item,
        spesifikasi: it.spesifikasi || "",
        kategori: it.kategori || "",
        jenis_item: it.jenis_item || "MATERIAL",
        qty_mr: String(it.qty_mr || 1),
        satuan: it.satuan || units[0]?.unit_code || "bh",
        tgl_dibutuhkan_item: it.tgl_dibutuhkan_item || "",
        catatan_item: it.catatan_item || "",
        request_new_item: !it.kode_item,
      }));
    }
    return [emptyItem()];
  });

  const [activePickerId, setActivePickerId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<"DRAFT" | "SUBMIT" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const filteredProjects = useMemo(() => {
    const q = projectQuery.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.nama_proyek.toLowerCase().includes(q) ||
        p.project_id.toLowerCase().includes(q)
    );
  }, [projects, projectQuery]);

  const selectedProject = useMemo(
    () => projects.find((p) => p.project_id === projectId),
    [projects, projectId]
  );

  function updateItem(id: string, patch: Partial<MrDraftItem>) {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, ...patch } : it))
    );
  }

  function selectCatalogItem(rowId: string, cat: CatalogItemOption) {
    updateItem(rowId, {
      kode_item: cat.kode_item,
      nama_item: cat.nama_item,
      spesifikasi: cat.spesifikasi || "",
      kategori: cat.kategori || "",
      jenis_item: cat.jenis_item || "MATERIAL",
      satuan: cat.satuan_utama || cat.satuan_pembelian || units[0]?.unit_code || "bh",
      request_new_item: false,
    });
    setActivePickerId(null);
  }

  function allowedUnitsForItem(kodeItem: string): UnitOption[] {
    if (!kodeItem) return units;
    const convUnits = new Set<string>();
    for (const c of conversions) {
      if (c.kode_item.toUpperCase() === kodeItem.toUpperCase()) {
        convUnits.add(c.from_unit.toLowerCase());
        convUnits.add(c.to_unit.toLowerCase());
      }
    }
    const cat = catalog.find(
      (x) => x.kode_item.toUpperCase() === kodeItem.toUpperCase()
    );
    if (cat?.satuan_utama) convUnits.add(cat.satuan_utama.toLowerCase());
    if (cat?.satuan_pembelian) convUnits.add(cat.satuan_pembelian.toLowerCase());

    if (convUnits.size === 0) return units;
    const matched = units.filter((u) => convUnits.has(u.unit_code.toLowerCase()));
    return matched.length > 0 ? matched : units;
  }

  async function handleSave(action: "DRAFT" | "SUBMIT") {
    setError(null);
    setInfo(null);

    if (!projectId) {
      setError("Pilih nama proyek terlebih dahulu.");
      return;
    }
    if (!requester.trim()) {
      setError("Nama requester wajib diisi.");
      return;
    }
    if (
      items.some(
        (i) => !i.nama_item.trim() || Number(i.qty_mr) <= 0 || !i.satuan
      )
    ) {
      setError("Pastikan setiap item memiliki nama, qty > 0, dan satuan baku.");
      return;
    }

    setSubmitting(action);
    try {
      const res = await fetch("/api/purchasing/mr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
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
              qty_mr: Number(it.qty_mr),
              satuan: it.satuan,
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

      const savedStatus = json.status || (action === "DRAFT" ? "DRAFT" : "PENDING_REVIEW");
      setInfo(
        action === "DRAFT"
          ? `Draft ${json.mr_id} tersimpan (${json.items_count ?? items.length} baris).`
          : `MR ${json.mr_id} berhasil diajukan (${json.items_count ?? items.length} baris).`
      );
      onSuccess?.({ mr_id: json.mr_id, status: savedStatus });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setSubmitting(null);
    }
  }

  return (
    <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Ajukan Material Request (Multi-Item)
          </h2>
          <p className="text-xs text-slate-500">
            Pilih proyek berdasarkan nama, hubungkan item ke Master Item, dan gunakan satuan baku.
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
          Total {items.length} item
        </span>
      </div>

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

      {/* Header MR */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Nama Proyek *
          </label>
          <input
            value={
              selectedProject
                ? `${selectedProject.nama_proyek} (${selectedProject.project_id})`
                : projectQuery
            }
            onChange={(e) => {
              setProjectId("");
              setProjectQuery(e.target.value);
            }}
            placeholder="Cari nama proyek atau kode (mis. DCI, Menarini, HVLS)..."
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
          {!projectId && (
            <div className="mt-1.5 max-h-40 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/60 p-1">
              {filteredProjects.slice(0, 10).map((p) => (
                <button
                  key={p.project_id}
                  type="button"
                  onClick={() => {
                    setProjectId(p.project_id);
                    setProjectQuery("");
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left text-xs hover:bg-white"
                >
                  <span className="font-semibold text-slate-900">
                    {p.nama_proyek}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">
                    {p.project_id}
                  </span>
                </button>
              ))}
              {filteredProjects.length === 0 && (
                <p className="px-3 py-2 text-xs text-slate-400">
                  Proyek tidak ditemukan.
                </p>
              )}
            </div>
          )}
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
            Tanggal Dibutuhkan
          </label>
          <input
            type="date"
            value={tglDibutuhkan}
            onChange={(e) => setTglDibutuhkan(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
        </div>
      </div>

      {/* Daftar Item */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">
            Daftar Item Kebutuhan
          </h3>
          <button
            type="button"
            onClick={() =>
              setItems((prev) => [...prev, emptyItem(tglDibutuhkan)])
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Item
          </button>
        </div>

        {items.map((it, idx) => {
          const q = it.nama_item.trim().toLowerCase();
          const suggestions =
            !it.kode_item && !it.request_new_item && q
              ? catalog
                  .filter(
                    (c) =>
                      c.nama_item.toLowerCase().includes(q) ||
                      c.kode_item.toLowerCase().includes(q) ||
                      c.spesifikasi.toLowerCase().includes(q)
                  )
                  .slice(0, 6)
              : [];
          const unitChoices = allowedUnitsForItem(it.kode_item);

          return (
            <div
              key={it.id}
              className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/40 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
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

                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setItems((prev) => prev.filter((x) => x.id !== it.id))
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </button>
                  )}
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-12">
                <div className="relative md:col-span-5">
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                    Nama Item / Cari Master Item *
                  </label>
                  <input
                    value={it.nama_item}
                    onFocus={() => setActivePickerId(it.id)}
                    onChange={(e) =>
                      updateItem(it.id, {
                        nama_item: e.target.value,
                        kode_item: "",
                      })
                    }
                    placeholder="Ketik nama atau kode item..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                  {activePickerId === it.id && suggestions.length > 0 && (
                    <div className="absolute z-20 mt-1 w-full rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
                      {suggestions.map((cat) => (
                        <button
                          key={cat.kode_item}
                          type="button"
                          onClick={() => selectCatalogItem(it.id, cat)}
                          className="flex w-full flex-col rounded-lg px-3 py-2 text-left hover:bg-slate-50"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-900">
                              {cat.nama_item}
                            </span>
                            <span className="font-mono text-[10px] text-indigo-700">
                              {cat.kode_item}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-500">
                            {cat.spesifikasi || "—"} · Satuan:{" "}
                            {cat.satuan_utama || "—"}
                          </span>
                        </button>
                      ))}
                    </div>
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
                    Satuan Baku *
                  </label>
                  <select
                    value={it.satuan}
                    onChange={(e) =>
                      updateItem(it.id, { satuan: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                  >
                    {unitChoices.map((u) => (
                      <option key={u.unit_code} value={u.unit_code}>
                        {u.unit_code} — {u.nama_satuan}
                        {u.is_pupr_standard ? " (PUPR)" : ""}
                      </option>
                    ))}
                  </select>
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

      {/* Lampiran & Catatan */}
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

      {/* Footer Actions */}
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
          onClick={() => handleSave("DRAFT")}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
        >
          <Save className="h-3.5 w-3.5" />
          {submitting === "DRAFT" ? "Menyimpan..." : "Simpan Draft"}
        </button>
        <button
          type="button"
          disabled={submitting !== null}
          onClick={() => handleSave("SUBMIT")}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5" />
          {submitting === "SUBMIT" ? "Mengajukan..." : "Ajukan MR"}
        </button>
      </div>
    </div>
  );
}
