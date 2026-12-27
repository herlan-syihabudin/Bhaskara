"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import {
  MrMultiItemForm,
  type ProjectOption,
  type UnitOption,
  type UnitConversionOption,
} from "@/components/dashboard/purchasing/MrMultiItemForm";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Download,
  ExternalLink,
  Eye,
  Plus,
  Printer,
  RefreshCw,
  Search,
  X,
  XCircle,
} from "lucide-react";

import { exportToCsv } from "@/lib/export/csv";
import { printMrFormalReport } from "@/lib/purchasing/mrExport";

type MrItem = {
  rowNumber: number;
  mr_id: string;
  tanggal: string;
  project_id: string;
  project_name?: string;
  kode_item?: string;
  nama_item: string;
  qty: string;
  satuan: string;
  prioritas: string;
  status: string;
  requester?: string;
  tgl_dibutuhkan?: string;
  need_by_date?: string;
  file_url?: string;
  catatan?: string;
  no_po: string;
  status_terima: string;
  qty_requested?: number;
  qty_ordered?: number;
  qty_received?: number;
  qty_outstanding?: number;
  fulfillment_status?: "OPEN" | "PARTIAL" | "COMPLETE";
  fulfillment_label?: string;
  po_qty_unlinked?: boolean;
  status_baku?: string;
  aging_hours?: number | null;
  aging_label?: string;
  is_stalled?: boolean;
  is_overdue?: boolean;
  source_type?: "OPERATIONAL" | "BACKFILL";
};

type UnitQtySummary = {
  unit: string;
  requested: number;
  ordered: number;
  received: number;
};

type MrDocumentGroup = {
  mr_id: string;
  tanggal: string;
  project_id: string;
  project_name: string;
  prioritas: string;
  requester: string;
  tgl_dibutuhkan: string;
  status_baku: string;
  no_po_list: string[];
  is_overdue: boolean;
  aging_label: string;
  max_row_number: number;
  items: MrItem[];
  by_unit: UnitQtySummary[];
  has_partial_item: boolean;
};

type MrTabGroupKey = "REVIEW" | "READY_PO" | "IN_PROCESS" | "HISTORY";
type MrView = "ALL" | MrTabGroupKey | "OVERDUE" | "PARTIAL";

type MasterItemOption = {
  kode_item?: string;
  nama_item: string;
  satuan_utama?: string;
};

type MrSummary = {
  total: number;
  pending_review: number;
  approved: number;
  po_issued: number;
  received: number;
  rejected: number;
  overdue: number;
  stalled: number;
  partial: number;
};

const TAB_GROUPS: Record<MrTabGroupKey, string[]> = {
  REVIEW: ["PENDING", "PENDING_REVIEW", "SUBMITTED", "UNDER_REVIEW", ""],
  READY_PO: ["APPROVED", "READY_FOR_PO"],
  IN_PROCESS: [
    "ORDERED",
    "PO_ISSUED",
    "PARTIAL",
    "PARTIALLY_ORDERED",
    "PARTIALLY_RECEIVED",
  ],
  HISTORY: [
    "RECEIVED",
    "DONE",
    "SELESAI",
    "CLOSED",
    "REJECTED",
    "CANCELLED",
    "CANCELED",
  ],
};

function safeStr(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

function statusBadge(status: string) {
  const s = safeStr(status).toUpperCase();
  if (["RECEIVED", "DONE", "SELESAI", "CLOSED"].includes(s)) {
    return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
  }
  if (s === "APPROVED") {
    return "bg-sky-50 text-sky-700 ring-1 ring-sky-200";
  }
  if (
    ["ORDERED", "PO_ISSUED", "PARTIALLY_ORDERED", "PARTIALLY_RECEIVED"].includes(
      s
    )
  ) {
    return "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200";
  }
  if (["REJECTED", "CANCELLED", "CANCELED"].includes(s)) {
    return "bg-rose-50 text-rose-700 ring-1 ring-rose-200";
  }
  return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
}

function getFulfillmentInfo(doc: MrDocumentGroup): {
  label: string;
  className: string;
  hasPo: boolean;
  hasGr: boolean;
  isComplete: boolean;
  isPartial: boolean;
} {
  const hasPo =
    doc.no_po_list.length > 0 || doc.by_unit.some((u) => u.ordered > 0);
  const hasGr = doc.by_unit.some((u) => u.received > 0);

  const allComplete =
    doc.by_unit.length > 0 &&
    doc.by_unit.every((u) => u.requested > 0 && u.received >= u.requested);

  if (doc.status_baku === "RECEIVED" || allComplete) {
    return {
      label: "Diterima Lengkap",
      className: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
      hasPo,
      hasGr,
      isComplete: true,
      isPartial: false,
    };
  }
  if (doc.has_partial_item || (hasGr && !allComplete)) {
    return {
      label: "Parsial · Menunggu GR",
      className: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
      hasPo,
      hasGr,
      isComplete: false,
      isPartial: true,
    };
  }
  if (hasPo) {
    return {
      label: "Dipesan · Menunggu GR",
      className: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200",
      hasPo,
      hasGr,
      isComplete: false,
      isPartial: false,
    };
  }
  return {
    label: "Belum Dipesan",
    className: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
    hasPo: false,
    hasGr: false,
    isComplete: false,
    isPartial: false,
  };
}

function formatQty(value: string | number) {
  const n = Number(value);
  return Number.isFinite(n) ? n.toLocaleString("id-ID") : String(value || "0");
}

function parseDateMs(raw: string): number {
  const s = safeStr(raw).trim();
  if (!s) return 0;
  const idMatch = s.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);
  if (idMatch) {
    return Date.UTC(
      Number(idMatch[3]),
      Number(idMatch[2]) - 1,
      Number(idMatch[1])
    );
  }
  const ms = Date.parse(s);
  return Number.isFinite(ms) ? ms : 0;
}

export default function MaterialRequestPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500">
          Memuat Material Request...
        </div>
      }
    >
      <MaterialRequestContent />
    </Suspense>
  );
}

function MaterialRequestContent() {
  const searchParams = useSearchParams();

  const [projectCatalog, setProjectCatalog] = useState<ProjectOption[]>([]);
  const [units, setUnits] = useState<UnitOption[]>([]);
  const [conversions, setConversions] = useState<UnitConversionOption[]>([]);

  const [items, setItems] = useState<MrItem[]>([]);
  const [projects, setProjects] = useState<string[]>([]);
  const [masterItems, setMasterItems] = useState<MasterItemOption[]>([]);
  const [summary, setSummary] = useState<MrSummary | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeView, setActiveView] = useState<MrView>("ALL");
  const [search, setSearch] = useState("");
  const [projectFilter, setProjectFilter] = useState("ALL");
  const [requesterFilter, setRequesterFilter] = useState("ALL");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [pageSize, setPageSize] = useState<number>(20);
  const [page, setPage] = useState<number>(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [poQueueOpen, setPoQueueOpen] = useState(false);
  const [detailDoc, setDetailDoc] = useState<MrDocumentGroup | null>(null);

  const [actor, setActor] = useState("");
  const [reviewNote, setReviewNote] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [allowEmptyNeedBy, setAllowEmptyNeedBy] = useState(false);
  const [requester, setRequester] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [mrRes, itemsRes] = await Promise.all([
        fetch("/api/purchasing/mr", { cache: "no-store" }),
        fetch("/api/purchasing/items?status=Active", {
          cache: "no-store",
        }).catch(() => null),
      ]);

      const json = await mrRes.json().catch(() => null);
      if (!mrRes.ok) {
        throw new Error(safeStr(json?.error) || `HTTP ${mrRes.status}`);
      }

      const list: MrItem[] = Array.isArray(json?.items) ? json.items : [];
      const projList: string[] = Array.isArray(json?.projects)
        ? json.projects
        : [];

      setItems(list);
      setSummary((json?.summary as MrSummary | undefined) ?? null);
      setProjects(projList);

      const projCatalog: ProjectOption[] = Array.isArray(json?.projectCatalog)
        ? json.projectCatalog
        : projList.map((code) => ({
            project_id: code,
            nama_proyek: json?.projectNames?.[code] || code,
          }));

      setProjectCatalog(projCatalog);
      if (Array.isArray(json?.units) && json.units.length > 0) {
        setUnits(json.units);
      }
      if (Array.isArray(json?.conversions)) {
        setConversions(json.conversions);
      }

      if (itemsRes?.ok) {
        const itemsJson = await itemsRes.json().catch(() => null);
        const rawList = Array.isArray(itemsJson?.items)
          ? itemsJson.items
          : Array.isArray(itemsJson)
            ? itemsJson
            : [];

        const options: MasterItemOption[] = rawList
          .map((row: Record<string, unknown>) => ({
            kode_item: safeStr(row?.kode_item ?? row?.kodeItem).trim(),
            nama_item: safeStr(row?.nama_item ?? row?.namaItem).trim(),
            satuan_utama: safeStr(
              row?.satuan_utama ?? row?.satuanUtama ?? row?.satuan
            ).trim(),
          }))
          .filter((item: MasterItemOption) => Boolean(item.nama_item));

        setMasterItems(options);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat MR.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    const qStatus = safeStr(searchParams.get("status")).trim().toUpperCase();
    const qMrId = safeStr(searchParams.get("mr_id")).trim();
    if (qStatus) {
      if (["PENDING", "PENDING_REVIEW", "SUBMITTED"].includes(qStatus)) {
        setActiveView("REVIEW");
      } else if (["APPROVED", "READY_FOR_PO"].includes(qStatus)) {
        setActiveView("READY_PO");
      } else if (
        [
          "ORDERED",
          "PO_ISSUED",
          "PARTIAL",
          "PARTIALLY_ORDERED",
          "PARTIALLY_RECEIVED",
        ].includes(qStatus)
      ) {
        setActiveView("IN_PROCESS");
      } else if (
        ["RECEIVED", "CLOSED", "REJECTED", "CANCELLED"].includes(qStatus)
      ) {
        setActiveView("HISTORY");
      }
    }
    if (qMrId) {
      setSearch(qMrId);
    }
  }, [searchParams]);

  const mrDocuments = useMemo<MrDocumentGroup[]>(() => {
    const map = new Map<
      string,
      MrDocumentGroup & { unitMap: Map<string, UnitQtySummary> }
    >();

    for (const row of items) {
      const id = safeStr(row.mr_id).trim() || `ROW-${row.rowNumber}`;
      const st = safeStr(row.status_baku || row.status).toUpperCase();
      const unitKey = (safeStr(row.satuan).trim() || "UNIT").toUpperCase();
      const qtyReq = Number(row.qty_requested ?? row.qty ?? 0) || 0;
      const qtyOrd = Number(row.qty_ordered ?? 0) || 0;
      const qtyRec = Number(row.qty_received ?? 0) || 0;
      const noPo = safeStr(row.no_po).trim();
      const itemPartial =
        row.fulfillment_status === "PARTIAL" ||
        (qtyRec > 0 && qtyRec < qtyReq) ||
        (qtyOrd > 0 && qtyOrd < qtyReq);

      let existing = map.get(id);
      if (!existing) {
        const unitMap = new Map<string, UnitQtySummary>();
        unitMap.set(unitKey, {
          unit: unitKey,
          requested: qtyReq,
          ordered: qtyOrd,
          received: qtyRec,
        });
        existing = {
          mr_id: id,
          tanggal: safeStr(row.tanggal),
          project_id: safeStr(row.project_id),
          project_name: safeStr(row.project_name),
          prioritas: safeStr(row.prioritas || "NORMAL").toUpperCase(),
          requester: safeStr(row.requester),
          tgl_dibutuhkan: safeStr(row.tgl_dibutuhkan || row.need_by_date),
          status_baku: st,
          no_po_list: noPo ? [noPo] : [],
          is_overdue: Boolean(row.is_overdue),
          aging_label: safeStr(row.aging_label),
          max_row_number: row.rowNumber || 0,
          items: [row],
          by_unit: [],
          has_partial_item: itemPartial,
          unitMap,
        };
        map.set(id, existing);
      } else {
        existing.items.push(row);
        existing.max_row_number = Math.max(
          existing.max_row_number,
          row.rowNumber || 0
        );
        if (noPo && !existing.no_po_list.includes(noPo)) {
          existing.no_po_list.push(noPo);
        }
        if (row.is_overdue) existing.is_overdue = true;
        if (itemPartial) existing.has_partial_item = true;
        if (
          TAB_GROUPS.HISTORY.includes(existing.status_baku) &&
          !TAB_GROUPS.HISTORY.includes(st)
        ) {
          existing.status_baku = st;
        }
        const u = existing.unitMap.get(unitKey) ?? {
          unit: unitKey,
          requested: 0,
          ordered: 0,
          received: 0,
        };
        u.requested += qtyReq;
        u.ordered += qtyOrd;
        u.received += qtyRec;
        existing.unitMap.set(unitKey, u);
      }
    }

    return Array.from(map.values())
      .map(({ unitMap, ...doc }) => ({
        ...doc,
        by_unit: Array.from(unitMap.values()),
      }))
      .sort((a, b) => {
        const ta = parseDateMs(a.tanggal);
        const tb = parseDateMs(b.tanggal);
        if (tb !== ta) return tb - ta;
        if (b.max_row_number !== a.max_row_number) {
          return b.max_row_number - a.max_row_number;
        }
        return b.mr_id.localeCompare(a.mr_id);
      });
  }, [items]);

  useEffect(() => {
    const qMrId = safeStr(searchParams.get("mr_id")).trim().toUpperCase();
    if (!qMrId || mrDocuments.length === 0) return;
    const found = mrDocuments.find((d) => d.mr_id.toUpperCase() === qMrId);
    if (found) setDetailDoc(found);
  }, [searchParams, mrDocuments]);

  const requesterOptions = useMemo(() => {
    return Array.from(
      new Set(mrDocuments.map((d) => d.requester.trim()).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b, "id"));
  }, [mrDocuments]);

  const tabCounts = useMemo(() => {
    const counts = {
      ALL: mrDocuments.length,
      REVIEW: 0,
      READY_PO: 0,
      IN_PROCESS: 0,
      HISTORY: 0,
      OVERDUE: 0,
      PARTIAL: 0,
    };
    for (const doc of mrDocuments) {
      if (TAB_GROUPS.REVIEW.includes(doc.status_baku)) counts.REVIEW++;
      else if (TAB_GROUPS.READY_PO.includes(doc.status_baku))
        counts.READY_PO++;
      else if (TAB_GROUPS.IN_PROCESS.includes(doc.status_baku))
        counts.IN_PROCESS++;
      else if (TAB_GROUPS.HISTORY.includes(doc.status_baku))
        counts.HISTORY++;

      if (doc.is_overdue) counts.OVERDUE++;
      if (doc.has_partial_item) counts.PARTIAL++;
    }
    return counts;
  }, [mrDocuments]);

  const activeCount =
    tabCounts.REVIEW + tabCounts.READY_PO + tabCounts.IN_PROCESS;

  const poQueueItems = useMemo(() => {
    return items.filter((m) => {
      const st = safeStr(m.status_baku || m.status).toUpperCase();
      const noPo = safeStr(m.no_po).trim();
      const sisa = m.qty_outstanding ?? Number(m.qty ?? 0);
      const isEligible = [
        "APPROVED",
        "PARTIALLY_ORDERED",
        "PARTIALLY_RECEIVED",
      ].includes(st);
      return (
        isEligible && (!noPo || sisa > 0 || m.fulfillment_status === "PARTIAL")
      );
    });
  }, [items]);

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mrDocuments.filter((doc) => {
      if (activeView === "OVERDUE" && !doc.is_overdue) return false;
      if (activeView === "PARTIAL" && !doc.has_partial_item) return false;
      if (
        activeView !== "ALL" &&
        activeView !== "OVERDUE" &&
        activeView !== "PARTIAL" &&
        !TAB_GROUPS[activeView].includes(doc.status_baku)
      ) {
        return false;
      }
      if (projectFilter !== "ALL" && doc.project_id !== projectFilter)
        return false;
      if (requesterFilter !== "ALL" && doc.requester !== requesterFilter) {
        return false;
      }
      if (dateFrom && doc.tanggal < dateFrom) return false;
      if (dateTo && doc.tanggal > dateTo) return false;
      if (!q) return true;
      const itemText = doc.items
        .map((i) => `${i.nama_item} ${i.catatan ?? ""}`)
        .join(" ");
      return [
        doc.mr_id,
        doc.project_id,
        doc.project_name,
        doc.requester,
        doc.no_po_list.join(" "),
        itemText,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [
    mrDocuments,
    activeView,
    projectFilter,
    requesterFilter,
    dateFrom,
    dateTo,
    search,
  ]);

  const filteredFlatItems = useMemo(
    () => filteredDocs.flatMap((d) => d.items),
    [filteredDocs]
  );

  const totalPages = Math.max(1, Math.ceil(filteredDocs.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedDocs = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredDocs.slice(start, start + pageSize);
  }, [filteredDocs, safePage, pageSize]);

  useEffect(() => {
    setPage(1);
  }, [
    activeView,
    projectFilter,
    requesterFilter,
    dateFrom,
    dateTo,
    search,
    pageSize,
  ]);

  function handleExportCsv() {
    exportToCsv({
      filename: `MR_${projectFilter}_${new Date().toLocaleDateString("en-CA", {
        timeZone: "Asia/Jakarta",
      })}`,
      rows: filteredFlatItems,
      columns: [
        { header: "No. MR", value: (m) => m.mr_id },
        { header: "Tanggal", value: (m) => m.tanggal },
        { header: "Kode Proyek", value: (m) => m.project_id },
        { header: "Nama Proyek", value: (m) => m.project_name || "" },
        { header: "Nama Item", value: (m) => m.nama_item },
        { header: "Qty", value: (m) => m.qty },
        { header: "Satuan", value: (m) => m.satuan },
        {
          header: "Tgl Dibutuhkan",
          value: (m) => m.tgl_dibutuhkan || m.need_by_date || "",
        },
        { header: "Prioritas", value: (m) => m.prioritas },
        { header: "Status", value: (m) => m.status_baku || m.status },
        { header: "Requester", value: (m) => m.requester || "" },
        { header: "No. PO", value: (m) => m.no_po || "" },
        { header: "Catatan", value: (m) => m.catatan || "" },
      ],
    });
  }

  function handlePrintPdf() {
    printMrFormalReport(
      filteredFlatItems.map((m) => ({
        mr_id: m.mr_id,
        tanggal: m.tanggal,
        project_id: m.project_id,
        project_name: m.project_name,
        nama_item: m.nama_item,
        qty: Number(m.qty) || 0,
        satuan: m.satuan,
        prioritas: m.prioritas,
        status: m.status_baku || m.status,
        requester: m.requester || "",
        tgl_dibutuhkan: m.tgl_dibutuhkan || m.need_by_date || "",
        catatan: m.catatan || "",
      })),
      `View: ${activeView} · Proyek: ${projectFilter}`
    );
  }

  async function handleMrDecision(action: "APPROVED" | "REJECTED") {
    if (!detailDoc) return;
    if (!actor.trim()) {
      setError("Nama approver wajib diisi.");
      return;
    }
    if (action === "REJECTED" && !reviewNote.trim()) {
      setError("Alasan penolakan wajib diisi.");
      return;
    }
    if (
      action === "APPROVED" &&
      !safeStr(detailDoc.tgl_dibutuhkan).trim() &&
      !allowEmptyNeedBy
    ) {
      setError(
        "Tanggal Dibutuhkan kosong. Centang pengecualian Need-by Date atau lengkapi dulu."
      );
      return;
    }
    const confirmed = window.confirm(
      action === "APPROVED"
        ? `Setujui Material Request ${detailDoc.mr_id} (${detailDoc.items.length} item)?`
        : `Tolak Material Request ${detailDoc.mr_id} (${detailDoc.items.length} item)?`
    );
    if (!confirmed) return;

    setUpdatingStatus(true);
    setError(null);
    try {
      for (const row of detailDoc.items) {
        const res = await fetch("/api/purchasing/mr/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            rowNumber: row.rowNumber,
            mr_id: row.mr_id,
            action,
            actor: actor.trim(),
            note: reviewNote.trim(),
            expectedStatus: row.status_baku || row.status,
            allowEmptyNeedBy,
          }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(
            safeStr(json?.error) || "Gagal memperbarui status MR."
          );
        }
      }
      setDetailDoc(null);
      setReviewNote("");
      setAllowEmptyNeedBy(false);
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memproses approval."
      );
    } finally {
      setUpdatingStatus(false);
    }
  }

  const viewButtons: { key: MrView; label: string; count: number }[] = [
    { key: "ALL", label: "Semua MR", count: tabCounts.ALL },
    { key: "REVIEW", label: "Perlu Review", count: tabCounts.REVIEW },
    { key: "READY_PO", label: "Siap PO", count: tabCounts.READY_PO },
    { key: "IN_PROCESS", label: "Dalam Proses", count: tabCounts.IN_PROCESS },
    { key: "HISTORY", label: "Riwayat", count: tabCounts.HISTORY },
    {
      key: "OVERDUE",
      label: "Overdue",
      count: summary?.overdue ?? tabCounts.OVERDUE,
    },
    {
      key: "PARTIAL",
      label: "Parsial",
      count: summary?.partial ?? tabCounts.PARTIAL,
    },
  ];

  const detailFulfillment = detailDoc ? getFulfillmentInfo(detailDoc) : null;

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            href="/dashboard/purchasing"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Dashboard Purchasing
          </Link>
          <h1 className="mt-2 flex items-center gap-2 text-2xl font-bold text-slate-900">
            <ClipboardList className="h-6 w-6 text-indigo-600" />
            Material Request (MR)
          </h1>
          <p className="text-sm text-slate-500">
            {mrDocuments.length} dokumen MR · {items.length} baris item · MR
            Aktif: {activeCount} · Riwayat: {tabCounts.HISTORY}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPoQueueOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
          >
            Antrean PO
            <span className="rounded-full bg-indigo-600 px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
              {poQueueItems.length}
            </span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={loading || filteredFlatItems.length === 0}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={handlePrintPdf}
            disabled={loading || filteredFlatItems.length === 0}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / PDF
          </button>
          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loading}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => {
              setFormError(null);
              setModalOpen(true);
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            Ajukan MR
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[
          {
            label: "Total Dokumen MR",
            value: tabCounts.ALL,
            color: "text-slate-900",
          },
          {
            label: "Perlu Review",
            value: tabCounts.REVIEW,
            color: "text-amber-700",
          },
          { label: "Siap PO", value: tabCounts.READY_PO, color: "text-sky-700" },
          {
            label: "Dalam Proses",
            value: tabCounts.IN_PROCESS,
            color: "text-indigo-700",
          },
          {
            label: "Riwayat Selesai",
            value: tabCounts.HISTORY,
            color: "text-emerald-700",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <p className="text-xs font-medium text-slate-500">{stat.label}</p>
            <p className={`mt-1 text-2xl font-bold tabular-nums ${stat.color}`}>
              {loading ? "—" : stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {viewButtons.map((t) => {
          const active = activeView === t.key;
          const isOverdue = t.key === "OVERDUE";
          const isPartial = t.key === "PARTIAL";

          const btnClass = active
            ? isOverdue
              ? "border-rose-600 bg-rose-600 text-white"
              : isPartial
                ? "border-indigo-600 bg-indigo-600 text-white"
                : "border-slate-900 bg-slate-900 text-white"
            : isOverdue
              ? "border-rose-200 bg-rose-50/70 text-rose-700 hover:bg-rose-100"
              : isPartial
                ? "border-indigo-200 bg-indigo-50/70 text-indigo-700 hover:bg-indigo-100"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50";

          return (
            <button
              key={t.key}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveView(t.key)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${btnClass}`}
            >
              {t.label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                  active ? "bg-white/20 text-white" : "bg-black/5 text-current"
                }`}
              >
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-6">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari MR ID, proyek, item, requester, PO..."
            className="h-9 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-indigo-500"
          />
        </div>
        <select
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700"
        >
          <option value="ALL">Semua Proyek</option>
          {projects.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <select
          value={requesterFilter}
          onChange={(e) => setRequesterFilter(e.target.value)}
          className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700"
        >
          <option value="ALL">Semua Requester</option>
          {requesterOptions.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          className="h-9 rounded-xl border border-slate-200 px-2.5 text-xs text-slate-700"
          title="Dari tanggal"
        />
        <input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          className="h-9 rounded-xl border border-slate-200 px-2.5 text-xs text-slate-700"
          title="Sampai tanggal"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1120px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">MR ID</th>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Proyek</th>
                <th className="px-4 py-3">Ringkasan Item &amp; Satuan</th>
                <th className="px-4 py-3 text-center">Prioritas</th>
                <th className="px-4 py-3">Requester</th>
                <th className="px-4 py-3 text-center">
                  Approval &amp; Pemenuhan
                </th>
                <th className="px-4 py-3">No. PO</th>
                <th className="px-4 py-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-5 py-10 text-center text-slate-400"
                  >
                    Memuat dokumen Material Request...
                  </td>
                </tr>
              ) : pagedDocs.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-5 py-10 text-center text-slate-400"
                  >
                    Tidak ada dokumen MR yang cocok.
                  </td>
                </tr>
              ) : (
                pagedDocs.map((doc) => {
                  const firstItem = doc.items[0];
                  const itemCount = doc.items.length;
                  const canReview = TAB_GROUPS.REVIEW.includes(doc.status_baku);
                  const noPoText = doc.no_po_list.join(", ");
                  const fulfillment = getFulfillmentInfo(doc);
                  const isBackfillDoc = doc.items.some(
                    (i) => i.source_type === "BACKFILL"
                  );

                  return (
                    <tr key={doc.mr_id} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold text-slate-900">
                        {doc.mr_id}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                        {doc.tanggal || "—"}
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-slate-800">
                        <div>{doc.project_id || "—"}</div>
                        {doc.project_name && (
                          <div className="text-[11px] font-normal text-slate-500">
                            {doc.project_name}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-900">
                        <div className="font-semibold">
                          {firstItem?.nama_item || "—"}
                          {itemCount > 1 && (
                            <span className="ml-1.5 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                              +{itemCount - 1} item ({itemCount} total)
                            </span>
                          )}
                        </div>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {doc.by_unit.map((u) => (
                            <span
                              key={u.unit}
                              className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] text-slate-700 tabular-nums"
                            >
                              {formatQty(u.requested)} {u.unit} · PO{" "}
                              {formatQty(u.ordered)} · GR {formatQty(u.received)}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-center text-xs font-semibold text-slate-600">
                        {doc.prioritas}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                        <div>{doc.requester || "—"}</div>
                        {doc.tgl_dibutuhkan && (
                          <div className="text-[11px] text-slate-400">
                            Butuh: {doc.tgl_dibutuhkan}
                          </div>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-center">
                        <div className="flex flex-col items-center gap-1">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${statusBadge(
                              doc.status_baku
                            )}`}
                          >
                            {doc.status_baku || "PENDING_REVIEW"}
                          </span>
                          <span
                            className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium ${fulfillment.className}`}
                          >
                            {fulfillment.label}
                          </span>
                          {isBackfillDoc && (
                            <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-semibold text-slate-600 ring-1 ring-slate-200">
                              BACKFILL
                            </span>
                          )}
                          {doc.is_overdue && (
                            <span className="text-[10px] font-semibold text-rose-600">
                              OVERDUE
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">
                        {noPoText || (
                          <span className="font-sans text-slate-400">
                            Belum ada PO
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-center">
                        <button
                          type="button"
                          onClick={() => {
                            setReviewNote("");
                            setAllowEmptyNeedBy(false);
                            setDetailDoc(doc);
                          }}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          {canReview ? "Review" : "Detail"}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/60 px-4 py-3 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span>
              Menampilkan{" "}
              {pagedDocs.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
              {(safePage - 1) * pageSize + pagedDocs.length} dari{" "}
              {filteredDocs.length} dokumen MR
            </span>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700"
            >
              {[20, 50, 100].map((n) => (
                <option key={n} value={n}>
                  {n} / halaman
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold disabled:opacity-40"
            >
              Prev
            </button>
            <span className="px-2 font-semibold text-slate-800">
              Halaman {safePage} dari {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {poQueueOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]">
          <div className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Informasi Antrean PO
                </h2>
                <p className="text-xs text-slate-500">
                  {poQueueItems.length} baris siap/sedang diproses ke PO (tanpa
                  informasi harga).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPoQueueOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-y-auto p-6">
              {poQueueItems.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-400">
                  Tidak ada MR dalam antrean PO saat ini.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full min-w-[720px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                        <th className="px-3.5 py-2.5">MR ID</th>
                        <th className="px-3.5 py-2.5">Proyek</th>
                        <th className="px-3.5 py-2.5">Item</th>
                        <th className="px-3.5 py-2.5 text-right">Qty MR</th>
                        <th className="px-3.5 py-2.5 text-right">
                          Sisa Belum PO/GR
                        </th>
                        <th className="px-3.5 py-2.5">No. PO</th>
                        <th className="px-3.5 py-2.5 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {poQueueItems.map((m) => {
                        const noPo = safeStr(m.no_po).trim();
                        const hasPo = Boolean(noPo);
                        const qtyOrdered = Number(m.qty_ordered ?? 0);
                        const queueLabel = !hasPo
                          ? "Belum Ada PO"
                          : m.po_qty_unlinked
                            ? "PO Terbit (Qty Unlinked)"
                            : qtyOrdered > 0 &&
                                Number(m.qty_received ?? 0) === 0
                              ? "PO Terbit (GR 0)"
                              : "Parsial";
                        const queueBadge = !hasPo
                          ? "bg-amber-50 text-amber-800 ring-1 ring-amber-200"
                          : m.po_qty_unlinked
                            ? "bg-rose-50 text-rose-700 ring-1 ring-rose-200"
                            : "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200";

                        return (
                          <tr
                            key={`q-${m.rowNumber}-${m.mr_id}`}
                            className="hover:bg-slate-50/70"
                          >
                            <td className="whitespace-nowrap px-3.5 py-2.5 font-mono font-semibold text-slate-900">
                              {m.mr_id}
                            </td>
                            <td className="px-3.5 py-2.5 text-slate-700">
                              <div className="font-semibold">
                                {m.project_id}
                              </div>
                              {m.project_name && (
                                <div className="text-[11px] text-slate-500">
                                  {m.project_name}
                                </div>
                              )}
                            </td>
                            <td className="px-3.5 py-2.5 text-slate-900">
                              {m.nama_item}
                            </td>
                            <td className="whitespace-nowrap px-3.5 py-2.5 text-right tabular-nums text-slate-700">
                              {formatQty(m.qty)} {m.satuan.toUpperCase()}
                            </td>
                            <td className="whitespace-nowrap px-3.5 py-2.5 text-right font-semibold tabular-nums text-indigo-700">
                              {formatQty(m.qty_outstanding ?? m.qty)}{" "}
                              {m.satuan.toUpperCase()}
                            </td>
                            <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-slate-600">
                              {noPo || "Belum terbit"}
                            </td>
                            <td className="whitespace-nowrap px-3.5 py-2.5 text-center">
                              <span
                                className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${queueBadge}`}
                              >
                                {queueLabel}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 px-6 py-3 text-xs">
              <span className="text-slate-500">
                Mode informasi saja — penerbitan PO &amp; harga dikelola di modul
                PO.
              </span>
              <button
                type="button"
                onClick={() => setPoQueueOpen(false)}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-50"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-[1px]">
          <div className="my-6 w-full max-w-4xl">
            {formError && (
              <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800">
                {formError}
              </div>
            )}
            <MrMultiItemForm
              projects={projectCatalog}
              catalog={masterItems.map((m) => ({
                kode_item: m.kode_item || "",
                nama_item: m.nama_item,
                jenis_item: "MATERIAL",
                kategori: "",
                spesifikasi: "",
                satuan_utama: m.satuan_utama || "UNIT",
                is_po_ready: true,
              }))}
              units={units}
              conversions={conversions}
              defaultRequester={requester}
              onCancel={() => setModalOpen(false)}
              onSuccess={async () => {
                setRequester("");
                setModalOpen(false);
                await loadData();
              }}
            />
          </div>
        </div>
      )}

      {detailDoc && detailFulfillment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-6 py-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-900">
                    {detailDoc.mr_id}
                  </h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${statusBadge(
                      detailDoc.status_baku
                    )}`}
                  >
                    {detailDoc.status_baku}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${detailFulfillment.className}`}
                  >
                    {detailFulfillment.label}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {detailDoc.project_id}
                  {detailDoc.project_name ? ` — ${detailDoc.project_name}` : ""}{" "}
                  · {detailDoc.tanggal || "—"} · {detailDoc.items.length} item
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailDoc(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 overflow-y-auto px-6 py-4 text-xs">
              <div className="grid gap-2.5 sm:grid-cols-3">
                {detailDoc.by_unit.map((u) => (
                  <div
                    key={u.unit}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3"
                  >
                    <div className="text-[10px] font-semibold uppercase text-slate-500">
                      Satuan {u.unit}
                    </div>
                    <div className="mt-1.5 grid grid-cols-3 gap-1 text-center">
                      <div>
                        <div className="text-sm font-bold text-slate-900 tabular-nums">
                          {formatQty(u.requested)}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          Diminta
                        </div>
                      </div>
                      <div>
                        <div className="text-sm font-bold text-indigo-700 tabular-nums">
                          {formatQty(u.ordered)}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          Dipesan
                        </div>
                      </div>
                      <div>
                        <div className="text-sm font-bold text-emerald-700 tabular-nums">
                          {formatQty(u.received)}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          Diterima
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3.5">
                <div>
                  <span className="text-slate-500">Requester:</span>{" "}
                  <span className="font-medium text-slate-800">
                    {detailDoc.requester || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">No. PO:</span>{" "}
                  <span className="font-mono text-slate-800">
                    {detailDoc.no_po_list.join(", ") || "Belum ada PO"}
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full min-w-[640px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-semibold uppercase text-slate-500">
                      <th className="px-3 py-2">Item</th>
                      <th className="px-3 py-2 text-right">Diminta</th>
                      <th className="px-3 py-2 text-right">PO / GR</th>
                      <th className="px-3 py-2 text-center">Butuh</th>
                      <th className="px-3 py-2">Catatan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {detailDoc.items.map((it) => {
                      const needBy =
                        it.tgl_dibutuhkan || it.need_by_date || "—";
                      const req = Number(it.qty_requested ?? it.qty ?? 0) || 0;
                      const rec = Number(it.qty_received ?? 0) || 0;
                      const pct =
                        req > 0
                          ? Math.min(100, Math.round((rec / req) * 100))
                          : 0;
                      return (
                        <tr key={`${it.rowNumber}-${it.nama_item}`}>
                          <td className="px-3 py-2 font-medium text-slate-900">
                            <div>{it.nama_item}</div>
                            <div className="mt-1 flex items-center gap-2">
                              <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100">
                                <div
                                  className="h-full bg-emerald-500"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <span className="text-[10px] text-slate-500 tabular-nums">
                                GR {pct}%
                              </span>
                            </div>
                            {it.file_url && (
                              <a
                                href={it.file_url}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] text-indigo-600 hover:underline"
                              >
                                Lampiran <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums">
                            {formatQty(it.qty)} {it.satuan}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-slate-600">
                            {it.qty_ordered ?? 0} / {it.qty_received ?? 0}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2 text-center text-slate-700">
                            {needBy}
                          </td>
                          <td className="px-3 py-2 text-slate-600">
                            {it.catatan || "—"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="rounded-xl border border-slate-200 p-4">
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-700">
                  Riwayat Pemenuhan
                </h3>
                <ol className="space-y-2.5">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-900 text-[10px] font-bold text-white">
                      1
                    </span>
                    <div>
                      <div className="font-semibold text-slate-900">
                        MR diajukan
                      </div>
                      <div className="text-slate-500">
                        {detailDoc.items.length} baris item diminta oleh{" "}
                        {detailDoc.requester || "requester"}
                      </div>
                    </div>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                        [
                          "APPROVED",
                          "ORDERED",
                          "PO_ISSUED",
                          "PARTIALLY_ORDERED",
                          "PARTIALLY_RECEIVED",
                          "RECEIVED",
                          "CLOSED",
                        ].includes(detailDoc.status_baku)
                          ? "bg-sky-600 text-white"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      2
                    </span>
                    <div>
                      <div className="font-semibold text-slate-900">
                        {detailDoc.status_baku === "REJECTED"
                          ? "MR ditolak"
                          : "MR disetujui"}
                      </div>
                      <div className="text-slate-500">
                        {detailDoc.status_baku === "REJECTED"
                          ? "Permintaan dihentikan pada tahap review"
                          : TAB_GROUPS.REVIEW.includes(detailDoc.status_baku)
                            ? "Menunggu proses approval"
                            : "Siap/sedang diproses Purchasing"}
                      </div>
                    </div>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                        detailFulfillment.hasPo
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      3
                    </span>
                    <div>
                      <div className="font-semibold text-slate-900">
                        PO diterbitkan
                      </div>
                      <div className="text-slate-500">
                        {detailFulfillment.hasPo
                          ? `Ref: ${detailDoc.no_po_list.join(", ") || "PO tercatat"}`
                          : "Belum ada PO terbit"}
                      </div>
                    </div>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                        detailFulfillment.isComplete
                          ? "bg-emerald-600 text-white"
                          : detailFulfillment.hasGr
                            ? "bg-amber-500 text-white"
                            : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      4
                    </span>
                    <div>
                      <div className="font-semibold text-slate-900">
                        {detailFulfillment.label}
                      </div>
                      <div className="text-slate-500">
                        {detailFulfillment.isComplete
                          ? "Seluruh kuantitas telah diterima di GR"
                          : detailFulfillment.hasGr
                            ? "Sebagian barang sudah masuk GR, sisa masih ditunggu"
                            : "GR belum tercatat"}
                      </div>
                    </div>
                  </li>
                </ol>
              </div>

              {TAB_GROUPS.REVIEW.includes(detailDoc.status_baku) && (
                <div className="space-y-3 border-t border-slate-100 pt-3">
                  <div>
                    <label className="mb-1 block font-semibold text-slate-700">
                      Nama Approver *
                    </label>
                    <input
                      value={actor}
                      onChange={(e) => setActor(e.target.value)}
                      placeholder="Masukkan nama approver"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-slate-700">
                      Catatan Review / Alasan Penolakan
                    </label>
                    <textarea
                      rows={2}
                      value={reviewNote}
                      onChange={(e) => setReviewNote(e.target.value)}
                      placeholder="Wajib diisi jika menolak MR"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                    />
                  </div>
                  {!safeStr(detailDoc.tgl_dibutuhkan).trim() && (
                    <label className="flex cursor-pointer items-center gap-2 text-amber-800">
                      <input
                        type="checkbox"
                        checked={allowEmptyNeedBy}
                        onChange={(e) => setAllowEmptyNeedBy(e.target.checked)}
                        className="rounded border-amber-300"
                      />
                      Izinkan approval meski Tanggal Dibutuhkan kosong
                    </label>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/60 px-6 py-3">
              <button
                type="button"
                onClick={() => setDetailDoc(null)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Tutup
              </button>
              {TAB_GROUPS.REVIEW.includes(detailDoc.status_baku) && (
                <>
                  <button
                    type="button"
                    disabled={updatingStatus}
                    onClick={() => void handleMrDecision("REJECTED")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                  >
                    <XCircle className="h-4 w-4" />
                    Tolak
                  </button>
                  <button
                    type="button"
                    disabled={updatingStatus}
                    onClick={() => void handleMrDecision("APPROVED")}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Setujui MR
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
