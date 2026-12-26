"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  ExternalLink,
  Eye,
  Plus,
  RefreshCw,
  X,
} from "lucide-react";

type PoOption = {
  no_po: string;
  mr_id: string;
  project_id: string;
  vendor_id: string;
  vendor_name: string;
  qty_po?: number;
  harga_satuan?: number;
  total_po: number;
  status_po?: string;
  no_sj?: string;
  qty_terima?: number;
  status_terima: string;
};

type InvoiceRow = {
  rowNumber: number;
  invoice_id: string;
  no_invoice: string;
  tgl_invoice: string;
  jatuh_tempo: string;
  no_po: string;
  mr_id?: string;
  project_id: string;
  vendor_id?: string;
  vendor_name: string;
  nilai_invoice: number;
  total_po: number;
  harga_satuan?: number;
  selisih_rp: number;
  no_sj?: string;
  qty_po?: number;
  qty_terima?: number;
  status_terima: string;
  no_faktur_pajak: string;
  status_3way: string;
  catatan_selisih: string;
  file_url?: string;
  status_ap: string;
};

function fmtRp(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(n) ? n : 0);
}

function badge3Way(s: string) {
  const u = (s || "").toUpperCase();
  if (u === "READY_AP")
    return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
  if (u === "MATCHED") return "bg-sky-50 text-sky-700 ring-1 ring-sky-200";
  if (u === "MISMATCH") return "bg-rose-50 text-rose-700 ring-1 ring-rose-200";
  return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
}

function normPo(v: string) {
  return (v || "").trim().toUpperCase().replace(/\s+/g, "");
}

export default function InvoiceVerificationPage() {
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [poList, setPoList] = useState<PoOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter3Way, setFilter3Way] = useState("ALL");
  const [hideMatched, setHideMatched] = useState(false);

  const [viewMatchInv, setViewMatchInv] = useState<InvoiceRow | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [noPo, setNoPo] = useState("");
  const [noInvoice, setNoInvoice] = useState("");
  const [tglInvoice, setTglInvoice] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [jatuhTempo, setJatuhTempo] = useState("");
  const [nilaiInvoice, setNilaiInvoice] = useState("");
  const [noFakturPajak, setNoFakturPajak] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [catatan, setCatatan] = useState("");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/purchasing/invoices", {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Gagal memuat invoice");
      const nextInv: InvoiceRow[] = Array.isArray(json?.invoices)
        ? json.invoices
        : [];
      setInvoices(nextInv);
      setViewMatchInv((prev) =>
        prev
          ? nextInv.find((x) => x.rowNumber === prev.rowNumber) ?? null
          : null
      );
      const pos: PoOption[] = Array.isArray(json?.poList) ? json.poList : [];
      setPoList(pos);
      setNoPo((prev) => prev || pos[0]?.no_po || "");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal memuat data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const selectedPo = useMemo(
    () => poList.find((p) => p.no_po === noPo) ?? null,
    [poList, noPo]
  );

  const previewDiff = useMemo(() => {
    if (!selectedPo || !nilaiInvoice) return null;
    const val = Number(nilaiInvoice);
    if (!Number.isFinite(val)) return null;
    return Math.round(val - selectedPo.total_po);
  }, [selectedPo, nilaiInvoice]);

  const invoicedPoSet = useMemo(
    () => new Set(invoices.map((i) => normPo(i.no_po))),
    [invoices]
  );

  const poBelumInvoice = useMemo(
    () => poList.filter((p) => !invoicedPoSet.has(normPo(p.no_po))),
    [poList, invoicedPoSet]
  );

  const filtered = useMemo(() => {
    return invoices.filter((i) => {
      const st = (i.status_3way || "").toUpperCase();
      if (hideMatched && (st === "MATCHED" || st === "READY_AP")) return false;
      if (filter3Way !== "ALL" && st !== filter3Way) return false;
      return true;
    });
  }, [invoices, filter3Way, hideMatched]);

  const stats = useMemo(() => {
    let matched = 0;
    let mismatch = 0;
    let readyAp = 0;
    for (const inv of invoices) {
      const st = (inv.status_3way || "").toUpperCase();
      if (st === "MATCHED") matched++;
      else if (st === "MISMATCH") mismatch++;
      else if (st === "READY_AP") readyAp++;
    }
    return {
      poSiap: poBelumInvoice.length,
      matched,
      mismatch,
      readyAp,
    };
  }, [invoices, poBelumInvoice]);

  function openModalForPo(po?: PoOption) {
    if (po) {
      setNoPo(po.no_po);
      setNilaiInvoice(po.total_po > 0 ? String(po.total_po) : "");
    } else if (!noPo && poList[0]) {
      setNoPo(poList[0].no_po);
    }
    setModalOpen(true);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/purchasing/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          no_po: noPo,
          no_invoice: noInvoice,
          tgl_invoice: tglInvoice,
          jatuh_tempo: jatuhTempo,
          nilai_invoice: Number(nilaiInvoice),
          no_faktur_pajak: noFakturPajak,
          file_url: fileUrl,
          catatan,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Gagal simpan invoice");
      setNoInvoice("");
      setNilaiInvoice("");
      setNoFakturPajak("");
      setFileUrl("");
      setCatatan("");
      setModalOpen(false);
      await loadData();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal simpan invoice");
    } finally {
      setSaving(false);
    }
  }

  async function handleAction(
    rowNumber: number,
    action: "APPROVE_AP" | "HOLD_MISMATCH"
  ) {
    setError(null);
    const res = await fetch("/api/purchasing/invoices", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rowNumber, action }),
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json?.error || "Aksi gagal");
      return;
    }
    await loadData();
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            href="/dashboard/purchasing"
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Dashboard Purchasing
          </Link>
          <h1 className="mt-2 flex items-center gap-2 text-2xl font-bold text-slate-900">
            <BadgeCheck className="h-6 w-6 text-indigo-600" /> Invoice Verification
            (3-Way Match)
          </h1>
          <p className="text-sm text-slate-500">
            Cocokkan PO + GR (LOGISTIK) + Invoice Vendor sebelum masuk antrean
            Finance AP.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={loadData}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
          <button
            onClick={() => openModalForPo()}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 text-xs font-semibold text-white"
          >
            <Plus className="h-4 w-4" /> Input Invoice
          </button>
        </div>
      </div>

      {/* Ringkasan */}
      <div className="grid gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-medium text-slate-500">
            PO Belum Di-Invoice
          </div>
          <div className="mt-1 text-2xl font-bold text-slate-900">
            {stats.poSiap}
          </div>
        </div>
        <div className="rounded-2xl border border-sky-200 bg-sky-50/50 p-4 shadow-sm">
          <div className="text-xs font-medium text-sky-700">MATCHED</div>
          <div className="mt-1 text-2xl font-bold text-sky-800">
            {stats.matched}
          </div>
        </div>
        <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-4 shadow-sm">
          <div className="text-xs font-medium text-rose-700">MISMATCH</div>
          <div className="mt-1 text-2xl font-bold text-rose-800">
            {stats.mismatch}
          </div>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-sm">
          <div className="text-xs font-medium text-emerald-700">READY_AP</div>
          <div className="mt-1 text-2xl font-bold text-emerald-800">
            {stats.readyAp}
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {/* Daftar PO Siap Invoice */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-4 py-3">
          <h2 className="text-sm font-bold text-slate-900">
            Antrean PO Siap Invoice (dari PO_REGISTER)
          </h2>
          <p className="text-xs text-slate-500">
            Klik Input Invoice langsung dari baris PO agar otomatis menarik No.
            PO & nilai total PO.
          </p>
        </div>
        <table className="w-full min-w-[820px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
              <th className="px-4 py-2.5">No. PO / MR</th>
              <th className="px-4 py-2.5">Proyek</th>
              <th className="px-4 py-2.5">Vendor</th>
              <th className="px-4 py-2.5 text-right">Total PO</th>
              <th className="px-4 py-2.5">Status GR</th>
              <th className="px-4 py-2.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-400">
                  Memuat PO...
                </td>
              </tr>
            ) : poBelumInvoice.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-400">
                  Semua PO sudah memiliki invoice atau belum ada PO.
                </td>
              </tr>
            ) : (
              poBelumInvoice.map((p) => (
                <tr key={p.no_po} className="hover:bg-slate-50/70">
                  <td className="px-4 py-2.5 text-xs">
                    <div className="font-mono font-semibold text-slate-900">
                      {p.no_po}
                    </div>
                    <div className="text-slate-500">{p.mr_id || "—"}</div>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-slate-700">
                    {p.project_id || "—"}
                  </td>
                  <td className="px-4 py-2.5 text-xs text-slate-700">
                    {p.vendor_name}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-xs font-semibold text-slate-900">
                    {fmtRp(p.total_po)}
                  </td>
                  <td className="px-4 py-2.5 text-xs text-slate-600">
                    {p.status_terima}
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <button
                      onClick={() => openModalForPo(p)}
                      className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      Input Invoice
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Filter & Toggle Hide Matched */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {["ALL", "PENDING_GR", "MATCHED", "MISMATCH", "READY_AP"].map(
            (st) => (
              <button
                key={st}
                onClick={() => setFilter3Way(st)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                  filter3Way === st
                    ? "bg-slate-900 text-white"
                    : "border border-slate-200 bg-white text-slate-700"
                }`}
              >
                {st}
              </button>
            )
          )}
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600">
          <input
            type="checkbox"
            checked={hideMatched}
            onChange={(e) => setHideMatched(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-slate-900"
          />
          Hide matched items
        </label>
      </div>

      {/* Tabel Invoice */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[980px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
              <th className="px-4 py-3">Invoice</th>
              <th className="px-4 py-3">No. PO / Proyek</th>
              <th className="px-4 py-3">Vendor</th>
              <th className="px-4 py-3 text-right">PO vs Invoice</th>
              <th className="px-4 py-3">GR Status</th>
              <th className="px-4 py-3 text-center">3-Way</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                  Memuat...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                  Belum ada invoice tercatat.
                </td>
              </tr>
            ) : (
              filtered.map((inv) => {
                const st = (inv.status_3way || "").toUpperCase();
                const canApprove = st === "MATCHED";
                return (
                  <tr key={inv.rowNumber} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 text-xs">
                      <button
                        type="button"
                        onClick={() => setViewMatchInv(inv)}
                        className="font-mono font-semibold text-slate-900 hover:text-indigo-600 hover:underline"
                      >
                        {inv.no_invoice}
                      </button>
                      <div className="text-slate-500">
                        {inv.tgl_invoice} · FP: {inv.no_faktur_pajak || "—"}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <div className="font-mono font-medium text-slate-800">
                        {inv.no_po}
                      </div>
                      <div className="text-slate-500">{inv.project_id}</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      {inv.vendor_name}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs">
                      <div>PO: {fmtRp(inv.total_po)}</div>
                      <div
                        className={`font-semibold ${
                          Math.abs(inv.selisih_rp) > 100
                            ? "text-rose-600"
                            : "text-slate-900"
                        }`}
                      >
                        Inv: {fmtRp(inv.nilai_invoice)}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <div>{inv.status_terima}</div>
                      <div className="text-[11px] text-slate-500">
                        {inv.catatan_selisih}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badge3Way(
                          inv.status_3way
                        )}`}
                      >
                        {inv.status_3way}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-xs">
                      <div className="inline-flex gap-1.5">
                        <button
                          onClick={() => setViewMatchInv(inv)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Eye className="h-3.5 w-3.5" /> View
                        </button>
                        <button
                          disabled={!canApprove}
                          onClick={() =>
                            handleAction(inv.rowNumber, "APPROVE_AP")
                          }
                          title={
                            canApprove
                              ? "Kirim ke Finance AP"
                              : `Tidak bisa approve saat status ${st}`
                          }
                          className="rounded-lg bg-emerald-600 px-2.5 py-1 font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Siap AP
                        </button>
                        <button
                          onClick={() =>
                            handleAction(inv.rowNumber, "HOLD_MISMATCH")
                          }
                          className="rounded-lg border border-rose-200 px-2.5 py-1 font-semibold text-rose-700 hover:bg-rose-50"
                        >
                          Hold
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Drawer View Match (Standar Operasional) */}
      {viewMatchInv && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-4xl flex-col overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-900">
                    View match
                  </h2>
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badge3Way(
                      viewMatchInv.status_3way
                    )}`}
                  >
                    {viewMatchInv.status_3way}
                  </span>
                </div>
                <p className="mt-0.5 font-mono text-xs text-slate-500">
                  {viewMatchInv.no_invoice} ({viewMatchInv.invoice_id})
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  disabled={
                    (viewMatchInv.status_3way || "").toUpperCase() !== "MATCHED"
                  }
                  onClick={() =>
                    handleAction(viewMatchInv.rowNumber, "APPROVE_AP")
                  }
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Check className="h-3.5 w-3.5" /> Approve (Siap AP)
                </button>
                <button
                  onClick={() =>
                    handleAction(viewMatchInv.rowNumber, "HOLD_MISMATCH")
                  }
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  <X className="h-3.5 w-3.5" /> Hold / Reject
                </button>
                <button
                  onClick={() => setViewMatchInv(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Side-by-side Header Details */}
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-xs">
                <h3 className="mb-2 text-sm font-bold text-slate-900">
                  PO details
                </h3>
                <dl className="space-y-1.5">
                  <div className="flex justify-between">
                    <dt className="text-slate-500">PO number</dt>
                    <dd className="font-mono font-semibold text-slate-900">
                      {viewMatchInv.no_po}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Project</dt>
                    <dd className="font-medium text-slate-800">
                      {viewMatchInv.project_id || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Vendor</dt>
                    <dd className="font-medium text-slate-800">
                      {viewMatchInv.vendor_name}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Total PO</dt>
                    <dd className="font-mono font-bold text-slate-900">
                      {fmtRp(viewMatchInv.total_po)}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-xs">
                <h3 className="mb-2 text-sm font-bold text-slate-900">
                  Bill details
                </h3>
                <dl className="space-y-1.5">
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Invoice number</dt>
                    <dd className="font-mono font-semibold text-slate-900">
                      {viewMatchInv.no_invoice}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Tgl / Jatuh Tempo</dt>
                    <dd className="font-medium text-slate-800">
                      {viewMatchInv.tgl_invoice} /{" "}
                      {viewMatchInv.jatuh_tempo || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Faktur Pajak</dt>
                    <dd
                      className={`font-medium ${
                        viewMatchInv.total_po > 1_000_000 &&
                        !viewMatchInv.no_faktur_pajak
                          ? "text-rose-600"
                          : "text-slate-800"
                      }`}
                    >
                      {viewMatchInv.no_faktur_pajak || "Belum diisi"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Nilai Invoice</dt>
                    <dd
                      className={`font-mono font-bold ${
                        Math.abs(viewMatchInv.selisih_rp) > 100
                          ? "text-rose-600"
                          : "text-emerald-700"
                      }`}
                    >
                      {fmtRp(viewMatchInv.nilai_invoice)}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* 3-Way Matching Line Table */}
            <div className="mt-6">
              <h3 className="mb-2 text-sm font-bold text-slate-900">
                3-Way Matching
              </h3>
              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="px-3 py-2.5">PO Qty</th>
                      <th className="px-3 py-2.5 text-right">PO Amount</th>
                      <th className="px-3 py-2.5 text-right">Billed Amount</th>
                      <th className="px-3 py-2.5 text-right">Selisih (Rp)</th>
                      <th className="px-3 py-2.5">Received Qty / SJ</th>
                      <th className="px-3 py-2.5 text-center">Match Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-slate-100">
                      <td className="px-3 py-3 font-mono font-medium">
                        {viewMatchInv.qty_po ?? 0}
                      </td>
                      <td className="px-3 py-3 text-right font-mono">
                        {fmtRp(viewMatchInv.total_po)}
                      </td>
                      <td
                        className={`px-3 py-3 text-right font-mono font-semibold ${
                          Math.abs(viewMatchInv.selisih_rp) > 100
                            ? "text-rose-600"
                            : "text-slate-900"
                        }`}
                      >
                        {fmtRp(viewMatchInv.nilai_invoice)}
                      </td>
                      <td
                        className={`px-3 py-3 text-right font-mono font-semibold ${
                          Math.abs(viewMatchInv.selisih_rp) > 100
                            ? "text-rose-600"
                            : "text-emerald-700"
                        }`}
                      >
                        {fmtRp(viewMatchInv.selisih_rp)}
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-mono font-medium">
                          {viewMatchInv.qty_terima ?? 0}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          SJ: {viewMatchInv.no_sj || "—"}
                        </div>
                      </td>
                      <td className="px-3 py-3 text-center">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${badge3Way(
                            viewMatchInv.status_3way
                          )}`}
                        >
                          {viewMatchInv.status_3way}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                <span>
                  Catatan: <strong>{viewMatchInv.catatan_selisih}</strong>
                </span>
                {viewMatchInv.file_url &&
                  /^https?:\/\//i.test(viewMatchInv.file_url) && (
                    <a
                      href={viewMatchInv.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline"
                    >
                      Buka Bukti Invoice / FP
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Input Invoice */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-lg font-bold text-slate-900">
                Input Invoice Vendor
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 space-y-3 text-sm">
              <label className="block">
                <span className="text-xs font-medium text-slate-600">
                  No. PO *
                </span>
                <select
                  value={noPo}
                  onChange={(e) => setNoPo(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3"
                >
                  {poList.map((p) => (
                    <option key={p.no_po} value={p.no_po}>
                      {p.no_po} · {p.project_id} · {p.vendor_name} (
                      {fmtRp(p.total_po)})
                    </option>
                  ))}
                </select>
              </label>

              {selectedPo && (
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                  <div>
                    <span className="text-slate-500">Total PO: </span>
                    <span className="font-mono font-semibold text-slate-900">
                      {fmtRp(selectedPo.total_po)}
                    </span>
                    <span className="mx-2 text-slate-300">|</span>
                    <span className="text-slate-500">GR: </span>
                    <span className="font-medium text-slate-700">
                      {selectedPo.status_terima}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNilaiInvoice(String(selectedPo.total_po))}
                    className="font-semibold text-indigo-600 hover:underline"
                  >
                    Samakan
                  </button>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    No. Invoice *
                  </span>
                  <input
                    required
                    value={noInvoice}
                    onChange={(e) => setNoInvoice(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    Nilai Invoice (Rp) *
                  </span>
                  <input
                    required
                    type="number"
                    min="0"
                    step="any"
                    value={nilaiInvoice}
                    onChange={(e) => setNilaiInvoice(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                  />
                  {previewDiff !== null && (
                    <span
                      className={`mt-1 block text-[11px] font-medium ${
                        Math.abs(previewDiff) > 100
                          ? "text-rose-600"
                          : "text-emerald-700"
                      }`}
                    >
                      {Math.abs(previewDiff) > 100
                        ? `Selisih vs PO: ${fmtRp(previewDiff)}`
                        : "Cocok dengan Total PO"}
                    </span>
                  )}
                </label>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    Tgl Invoice
                  </span>
                  <input
                    type="date"
                    value={tglInvoice}
                    onChange={(e) => setTglInvoice(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    Jatuh Tempo
                  </span>
                  <input
                    type="date"
                    value={jatuhTempo}
                    onChange={(e) => setJatuhTempo(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    No. Faktur Pajak
                  </span>
                  <input
                    value={noFakturPajak}
                    onChange={(e) => setNoFakturPajak(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
              </div>
              <label className="block">
                <span className="text-xs font-medium text-slate-600">
                  Link File Invoice / FP
                </span>
                <input
                  type="url"
                  value={fileUrl}
                  onChange={(e) => setFileUrl(e.target.value)}
                  placeholder="https://drive.google.com/..."
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-600">
                  Catatan
                </span>
                <input
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                />
              </label>
              <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-9 rounded-xl border border-slate-200 px-4 text-xs font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-9 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white disabled:opacity-50"
                >
                  {saving ? "Menyimpan..." : "Simpan & Cek 3-Way"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
