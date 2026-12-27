"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Plus,
  Printer,
  RefreshCw,
  Search,
  Upload,
  X,
} from "lucide-react";

import { exportToCsv } from "@/lib/export/csv";
import { PoPrintDocument } from "@/components/dashboard/purchasing/PoPrintDocument";
import { EFFECTIVE_PPN_RATE } from "@/lib/purchasing/itemMasterRules";

type PoItemRecord = {
  no_po: string;
  line_no: number;
  mr_id: string;
  kode_item: string;
  nama_item: string;
  spesifikasi: string;
  satuan: string;
  qty_mr: number;
  qty_po: number;
  harga_satuan: number;
  diskon_rp: number;
  tax_mode: string;
  created_at: string;
};

type MrOption = {
  rowNumber: number;
  mr_id: string;
  tanggal: string;
  project_id: string;
  nama_proyek?: string;
  nama_item: string;
  kode_item?: string;
  qty: string;
  qty_mr?: number;
  qty_ordered?: number;
  qty_sisa?: number;
  satuan: string;
  prioritas: string;
  status_mr: string;
  linked_no_po: string;
  linked_pos?: Array<{ no_po: string; status_po: string; qty_po: number }>;
  linked_vendor_id: string;
  linked_log_id: string;
  status_terima: string;
  status_po?: string;
};

type VendorOption = {
  vendor_id: string;
  nama_vendor: string;
  kategori: string;
  alamat?: string;
  top_hari: string;
  status: string;
};

type PoEntry = {
  rowNumber: number;
  no_po: string;
  pr_id: string;
  mr_id: string;
  project_id: string;
  nama_proyek?: string;
  vendor_id: string;
  kode_item: string;
  qty_po: number;
  items_count?: number;
  items?: PoItemRecord[];
  harga_satuan: number;
  diskon: number;
  dpp: number;
  ppn_11: number;
  ongkir: number;
  total_po: number;
  tgl_kirim_est: string;
  status_po: string;
  revision_no?: number;
  is_incomplete?: boolean;
  audit_log?: string;
  file_url: string;
  created_at: string;
  created_by?: string;
  payment_terms?: string;
  quotation_no?: string;
  delivery_address?: string;
  item_count?: number;
  status_terima?: string;
};

type PoSummary = {
  mr_ready_po: number;
  po_draft?: number;
  po_issued?: number;
  po_in_process: number;
  total_po_value: number;
  total_po_issued_value?: number;
  po_pending_approval: number;
  po_not_fully_received: number;
  active_vendors: number;
};

type PoLineDraft = {
  id: string;
  mr_id: string;
  mrRowNumber?: number;
  kode_item: string;
  nama_item: string;
  spesifikasi: string;
  satuan: string;
  qty_mr: number;
  qty_sisa: number;
  qty_po: string;
  harga_satuan: string;
  diskon_rp: string;
  tax_mode: "EXCLUDE_PPN" | "INCLUDE_PPN" | "NON_PKP";
};

function safeStr(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

function toNum(v: unknown): number {
  const n = Number(String(v ?? "").replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

function formatRupiah(v: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(v) ? v : 0);
}

function formatDateWib(isoOrDate: string): string {
  if (!isoOrDate) return "—";
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return isoOrDate;
  return d.toLocaleString("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function parseCsvRows(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (ch === '"') {
      if (inQuotes && next === '"') {
        currentField += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      currentRow.push(currentField.trim());
      currentField = "";
    } else if ((ch === "\n" || ch === "\r") && !inQuotes) {
      if (ch === "\r" && next === "\n") i++;
      currentRow.push(currentField.trim());
      if (currentRow.some((c) => c !== "")) rows.push(currentRow);
      currentRow = [];
      currentField = "";
    } else {
      currentField += ch;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    if (currentRow.some((c) => c !== "")) rows.push(currentRow);
  }

  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.toLowerCase().replace(/^"|"$/g, ""));
  return rows.slice(1).map((cols) => {
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      obj[h] = cols[idx] ?? "";
    });
    return obj;
  });
}

function poStatusBadge(status: string) {
  const s = safeStr(status).toUpperCase();
  if (s === "INCOMPLETE_ITEMS" || s === "PROCESSING") {
    return "bg-amber-50 text-amber-800 ring-1 ring-amber-300";
  }
  if (
    s === "APPROVED" ||
    s === "ISSUED" ||
    s === "ACKNOWLEDGED" ||
    s === "PARTIALLY_RECEIVED" ||
    s === "DONE" ||
    s === "RECEIVED" ||
    s === "CLOSED"
  ) {
    return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
  }
  if (s === "CANCELLED" || s === "REJECTED") {
    return "bg-rose-50 text-rose-700 ring-1 ring-rose-200";
  }
  if (s === "DRAFT") {
    return "bg-slate-100 text-slate-600 ring-1 ring-slate-200";
  }
  return "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200";
}

function isGrValidForStatus(statusPo: string): boolean {
  const s = safeStr(statusPo).toUpperCase();
  return [
    "ISSUED",
    "ACKNOWLEDGED",
    "PARTIALLY_RECEIVED",
    "RECEIVED",
    "CLOSED",
    "DONE",
  ].includes(s);
}

function PurchaseOrderContent() {
  const searchParams = useSearchParams();
  const deepLinkHandledRef = useRef(false);
  const printTimerRef = useRef<number | null>(null);

  const [mrItems, setMrItems] = useState<MrOption[]>([]);
  const [vendors, setVendors] = useState<VendorOption[]>([]);
  const [poList, setPoList] = useState<PoEntry[]>([]);
  const [summary, setSummary] = useState<PoSummary | null>(null);
  const [tabPoName, setTabPoName] = useState("PO_REGISTER");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [importing, setImporting] = useState(false);
  const [updatingPo, setUpdatingPo] = useState<string | null>(null);

  const [detailPo, setDetailPo] = useState<PoEntry | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedMrId, setSelectedMrId] = useState<string>("");
  const [vendorId, setVendorId] = useState("");
  const [noPo, setNoPo] = useState("");
  const [prId, setPrId] = useState("");
  const [kodeItem, setKodeItem] = useState("");
  const [ongkir, setOngkir] = useState("0");
  const [kenaPpn, setKenaPpn] = useState(true);
  const [tglKirimEst, setTglKirimEst] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [poLines, setPoLines] = useState<PoLineDraft[]>([]);
  const [overOrderAuthorized, setOverOrderAuthorized] = useState(false);
  const [overOrderReason, setOverOrderReason] = useState("");
  const [paymentTerms, setPaymentTerms] = useState("NET 30");
  const [quotationNo, setQuotationNo] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [preparedBy, setPreparedBy] = useState("");

  const [selectedMrKeys, setSelectedMrKeys] = useState<string[]>([]);

  useEffect(() => {
    return () => {
      if (printTimerRef.current !== null) {
        window.clearTimeout(printTimerRef.current);
      }
    };
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/purchasing/po", { cache: "no-store" });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(safeStr(json?.error) || `HTTP ${res.status}`);
      }
      if (json?.tab_po) setTabPoName(String(json.tab_po));
      const nextMr = Array.isArray(json?.mrItems) ? json.mrItems : [];
      const nextPo = Array.isArray(json?.poList) ? json.poList : [];
      setMrItems(nextMr);
      setVendors(Array.isArray(json?.vendors) ? json.vendors : []);
      setPoList(nextPo);
      setSummary(json?.summary ?? null);

      setDetailPo((prev) =>
        prev ? nextPo.find((p: PoEntry) => p.no_po === prev.no_po) ?? prev : null
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data PO.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const vendorMap = useMemo(() => {
    const map = new Map<string, VendorOption>();
    for (const v of vendors) map.set(v.vendor_id, v);
    return map;
  }, [vendors]);

  const approvedMrLines = useMemo(
    () =>
      mrItems.filter((m) => {
        const st = safeStr(m.status_mr).trim().toUpperCase();
        const sisa =
          typeof m.qty_sisa === "number" ? m.qty_sisa : toNum(m.qty);
        return st === "APPROVED" && sisa > 0;
      }),
    [mrItems]
  );

  const openMrList = approvedMrLines;

  const approvedMrGroups = useMemo(() => {
    const map = new Map<string, MrOption[]>();
    for (const row of approvedMrLines) {
      const key = row.mr_id.trim().toUpperCase();
      if (!key) continue;
      const arr = map.get(key) ?? [];
      arr.push(row);
      map.set(key, arr);
    }
    return Array.from(map.entries()).map(([mr_id, rows]) => ({
      mr_id,
      project_id: rows[0]?.project_id || "",
      rows,
      totalItems: rows.length,
    }));
  }, [approvedMrLines]);

  const pendingMrList = useMemo(
    () =>
      mrItems.filter(
        (m) =>
          !m.linked_no_po &&
          !["APPROVED", "REJECTED", "CANCELLED"].includes(
            safeStr(m.status_mr).trim().toUpperCase()
          )
      ),
    [mrItems]
  );

  const createLineFromMr = useCallback(
    (mr?: MrOption): PoLineDraft => {
      const qtyMr = mr?.qty_sisa ?? (toNum(mr?.qty) || 1);
      return {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        mr_id: mr?.mr_id || "",
        mrRowNumber: mr?.rowNumber,
        kode_item: safeStr(mr?.kode_item).trim(),
        nama_item: mr?.nama_item || "",
        spesifikasi: "",
        satuan: mr?.satuan || "UNIT",
        qty_mr: qtyMr,
        qty_sisa: qtyMr,
        qty_po: String(qtyMr),
        harga_satuan: "",
        diskon_rp: "0",
        tax_mode: kenaPpn ? "EXCLUDE_PPN" : "NON_PKP",
      };
    },
    [kenaPpn]
  );

  const buildLinesFromMrId = useCallback(
    (mrId: string, projectId?: string): PoLineDraft[] => {
      const targetKey = mrId.trim().toUpperCase();
      const rows = approvedMrLines.filter(
        (m) =>
          m.mr_id.trim().toUpperCase() === targetKey &&
          (!projectId || m.project_id === projectId)
      );
      return rows.map((mr) => createLineFromMr(mr));
    },
    [approvedMrLines, createLineFromMr]
  );

  const openCreateModal = useCallback(
    (presetMr?: MrOption) => {
      const firstGroup = approvedMrGroups[0];
      const mainMrId = presetMr?.mr_id || firstGroup?.mr_id || "";
      const mainProjectId =
        presetMr?.project_id || firstGroup?.project_id || "";
      const initialLines = mainMrId
        ? buildLinesFromMrId(mainMrId, mainProjectId)
        : [];

      setFormError(null);
      setSelectedMrId(mainMrId);
      setVendorId(presetMr?.linked_vendor_id || vendors[0]?.vendor_id || "");
      setNoPo("");
      setPrId("");
      setKodeItem(safeStr(presetMr?.kode_item).trim());
      setOngkir("0");
      setKenaPpn(true);
      setTglKirimEst("");
      setFileUrl("");
      setPaymentTerms("NET 30");
      setQuotationNo("");
      setDeliveryAddress("");
      setPreparedBy("");
      setOverOrderAuthorized(false);
      setOverOrderReason("");
      setPoLines(initialLines);
      setModalOpen(true);
    },
    [approvedMrGroups, buildLinesFromMrId, vendors]
  );

  function handleSelectMainMr(mrId: string) {
    setSelectedMrId(mrId);
    const group = approvedMrGroups.find((g) => g.mr_id === mrId);
    if (!group) {
      setPoLines([]);
      return;
    }
    setPoLines(buildLinesFromMrId(group.mr_id, group.project_id));
  }

  function handleMergeMrIntoPo(mrIdToAdd: string) {
    const group = approvedMrGroups.find((g) => g.mr_id === mrIdToAdd);
    if (!group) return;

    const mainProj =
      mrItems.find((m) => m.mr_id === selectedMrId)?.project_id || "";

    if (mainProj && group.project_id !== mainProj) {
      setFormError(
        `MR ${group.mr_id} beda proyek (${group.project_id} vs ${mainProj}). 1 PO hanya untuk 1 proyek.`
      );
      return;
    }

    setFormError(null);
    setPoLines((prev) => {
      const existingKeys = new Set(
        prev.map((l) => `${l.mrRowNumber ?? ""}::${l.mr_id}::${l.nama_item}`)
      );
      const additions = group.rows
        .filter(
          (r) =>
            !existingKeys.has(`${r.rowNumber}::${r.mr_id}::${r.nama_item}`)
        )
        .map((r) => createLineFromMr(r));
      return [...prev, ...additions];
    });
  }

  const mrKeyOf = useCallback(
    (m: MrOption) => `${m.rowNumber}::${m.mr_id}`,
    []
  );

  const selectedMrObjects = useMemo(() => {
    const set = new Set(selectedMrKeys);
    return mrItems.filter((m) => set.has(mrKeyOf(m)));
  }, [mrItems, mrKeyOf, selectedMrKeys]);

  const selectedProjects = useMemo(
    () =>
      Array.from(
        new Set(selectedMrObjects.map((m) => m.project_id).filter(Boolean))
      ),
    [selectedMrObjects]
  );

  const hasMixedProjectSelection = selectedProjects.length > 1;

  function toggleMrCheckbox(m: MrOption) {
    const key = mrKeyOf(m);
    setSelectedMrKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  }

  function toggleSelectAllProjectMr(rows: MrOption[]) {
    const keys = rows.map(mrKeyOf);
    const allSelected =
      keys.length > 0 && keys.every((k) => selectedMrKeys.includes(k));
    setSelectedMrKeys((prev) =>
      allSelected
        ? prev.filter((k) => !keys.includes(k))
        : Array.from(new Set([...prev, ...keys]))
    );
  }

  const openCombinedPoModal = useCallback(() => {
    if (selectedMrObjects.length === 0) return;
    if (hasMixedProjectSelection) {
      setError(
        `Gabungan PO hanya untuk 1 proyek. Terdeteksi: ${selectedProjects.join(", ")}.`
      );
      return;
    }

    const first = selectedMrObjects[0];
    const lines = selectedMrObjects.map((mr) => createLineFromMr(mr));

    setError(null);
    setFormError(null);
    setSelectedMrId(first.mr_id);
    setVendorId(first.linked_vendor_id || vendors[0]?.vendor_id || "");
    setNoPo("");
    setPrId("");
    setKodeItem(safeStr(first.kode_item).trim());
    setOngkir("0");
    setKenaPpn(true);
    setTglKirimEst("");
    setFileUrl("");
    setPaymentTerms("NET 30");
    setQuotationNo("");
    setDeliveryAddress("");
    setPreparedBy("");
    setOverOrderAuthorized(false);
    setOverOrderReason("");
    setPoLines(lines);
    setModalOpen(true);
  }, [
    createLineFromMr,
    hasMixedProjectSelection,
    selectedMrObjects,
    selectedProjects,
    vendors,
  ]);

  useEffect(() => {
    if (loading || deepLinkHandledRef.current) return;
    const queryMrId = safeStr(searchParams?.get("mr_id")).trim();
    if (!queryMrId) return;

    deepLinkHandledRef.current = true;
    const matched = openMrList.find(
      (m) => m.mr_id.toUpperCase() === queryMrId.toUpperCase()
    );
    if (matched) {
      openCreateModal(matched);
    } else {
      setSearch(queryMrId);
    }
  }, [loading, openCreateModal, openMrList, searchParams]);

  const filteredPo = useMemo(() => {
    const q = search.trim().toLowerCase();
    return poList.filter((p) => {
      const st = safeStr(p.status_po).trim().toUpperCase();
      if (statusFilter !== "ALL") {
        if (statusFilter === "PENDING_APPROVAL") {
          if (!["PENDING_APPROVAL", "SUBMITTED"].includes(st)) return false;
        } else if (st !== statusFilter) {
          return false;
        }
      }
      if (!q) return true;
      const vName = vendorMap.get(p.vendor_id)?.nama_vendor ?? "";
      return [
        p.no_po,
        p.pr_id,
        p.mr_id,
        p.project_id,
        p.nama_proyek || "",
        p.vendor_id,
        vName,
        p.kode_item,
        p.status_po,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [poList, search, statusFilter, vendorMap]);

  const totalNilaiPo = useMemo(
    () =>
      poList
        .filter(
          (p) =>
            !["REJECTED", "CANCELLED"].includes(
              safeStr(p.status_po).trim().toUpperCase()
            )
        )
        .reduce((acc, p) => acc + (Number(p.total_po) || 0), 0),
    [poList]
  );

  const multiCalc = useMemo(() => {
    let subtotal = 0;
    let diskonTotal = 0;
    let dppTotal = 0;
    let ppnTotal = 0;
    let hasOverOrder = false;
    const rate = Math.max(0, EFFECTIVE_PPN_RATE);

    const computedLines = poLines.map((line) => {
      const qty = Math.max(0, toNum(line.qty_po));
      const price = Math.max(0, toNum(line.harga_satuan));
      const gross = Math.round(qty * price);
      const disc = Math.max(
        0,
        Math.min(Math.round(toNum(line.diskon_rp)), gross)
      );
      const afterDisc = Math.max(0, gross - disc);

      let dpp = afterDisc;
      let ppn = 0;
      if (line.tax_mode === "INCLUDE_PPN" && rate > 0) {
        dpp = Math.round(afterDisc / (1 + rate));
        ppn = Math.round(afterDisc - dpp);
      } else if (line.tax_mode === "EXCLUDE_PPN" && rate > 0) {
        dpp = afterDisc;
        ppn = Math.round(dpp * rate);
      }

      const isOver = line.mr_id ? qty > line.qty_sisa + 1e-9 : false;
      if (isOver) hasOverOrder = true;

      subtotal += gross;
      diskonTotal += disc;
      dppTotal += dpp;
      ppnTotal += ppn;

      return { ...line, gross, disc, dpp, ppn, subtotalLine: dpp + ppn, isOver };
    });

    const ship = Math.max(0, Math.round(toNum(ongkir)));
    return {
      lines: computedLines,
      subtotal,
      diskonTotal,
      dppTotal,
      ppnTotal,
      ongkir: ship,
      grandTotal: dppTotal + ppnTotal + ship,
      hasOverOrder,
    };
  }, [poLines, ongkir]);

  async function submitPo(targetStatus: "DRAFT" | "PENDING_APPROVAL") {
    const mainMr =
      mrItems.find(
        (m) => m.mr_id.trim().toUpperCase() === selectedMrId.trim().toUpperCase()
      ) ??
      mrItems.find(
        (m) => m.mr_id.trim().toUpperCase() === (poLines[0]?.mr_id || "").trim().toUpperCase()
      ) ??
      null;

    if (!mainMr && poLines.length === 0) {
      setFormError("Pilih Material Request (MR) utama terlebih dahulu.");
      return;
    }
    if (!vendorId) {
      setFormError("Pilih vendor dari MASTER_VENDOR.");
      return;
    }
    if (poLines.length === 0) {
      setFormError("Tambahkan minimal 1 item PO.");
      return;
    }
    const invalidLine = poLines.find(
      (l) => !l.nama_item.trim() || toNum(l.qty_po) <= 0
    );
    if (invalidLine) {
      setFormError("Setiap item harus punya nama barang dan Qty PO > 0.");
      return;
    }
    if (
      multiCalc.hasOverOrder &&
      (!overOrderAuthorized || !overOrderReason.trim())
    ) {
      setFormError(
        "Qty PO melebihi sisa MR. Centang otorisasi khusus dan isi alasannya."
      );
      return;
    }
    if (!mainMr) {
      setFormError("MR utama tidak ditemukan.");
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      const items = multiCalc.lines.map((l) => ({
        mr_id: l.mr_id || mainMr.mr_id,
        mrRowNumber: l.mrRowNumber,
        kode_item: l.kode_item,
        nama_item: l.nama_item,
        spesifikasi: l.spesifikasi,
        satuan: l.satuan,
        qty_mr: l.qty_mr,
        qty_sisa: l.qty_sisa,
        qty_po: toNum(l.qty_po),
        harga_satuan: toNum(l.harga_satuan),
        diskon_rp: toNum(l.diskon_rp),
        tax_mode: l.tax_mode,
        dpp: l.dpp,
        ppn: l.ppn,
        subtotal: l.subtotalLine,
        is_over_order: l.isOver,
      }));

      const firstItem = items[0];
      const requestId = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
      const res = await fetch("/api/purchasing/po", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          request_id: requestId,
          action:
            targetStatus === "PENDING_APPROVAL" ? "SUBMIT_APPROVAL" : "DRAFT",
          mrRowNumber: mainMr.rowNumber,
          mr_id: mainMr.mr_id,
          pr_id: prId.trim(),
          project_id: mainMr.project_id,
          vendor_id: vendorId,
          kode_item: kodeItem.trim() || firstItem?.kode_item || "",
          no_po: noPo.trim(),
          qty_po: firstItem?.qty_po ?? 1,
          harga_satuan: firstItem?.harga_satuan ?? 0,
          diskon: firstItem?.diskon_rp ?? 0,
          ongkir: multiCalc.ongkir,
          kena_ppn: kenaPpn,
          tgl_kirim_est: tglKirimEst.trim(),
          status_po: targetStatus,
          file_url: fileUrl.trim(),
          items,
          payment_terms: paymentTerms.trim(),
          quotation_no: quotationNo.trim(),
          delivery_address: deliveryAddress.trim(),
          prepared_by: preparedBy.trim(),
          overOrderAuthorized,
          overOrderReason: overOrderReason.trim(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(safeStr(json?.error) || "Gagal menerbitkan PO.");
      }
      setModalOpen(false);
      setSelectedMrKeys([]);
      await loadData();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Gagal menyimpan PO.");
    } finally {
      setSaving(false);
    }
  }

  async function handlePoStatusAction(
    po: PoEntry,
    action: "PENDING_APPROVAL" | "APPROVED" | "ISSUED" | "CANCELLED"
  ) {
    const actor = window.prompt(
      `Masukkan nama PIC / Approver untuk aksi ${action} pada ${po.no_po}:`
    );
    if (!actor || !actor.trim()) return;

    let note = "";
    if (action === "CANCELLED") {
      const reason = window.prompt(
        `Alasan pembatalan PO ${po.no_po} (min. 5 karakter):`
      );
      if (!reason || reason.trim().length < 5) return;
      note = reason.trim();
    }

    setUpdatingPo(po.no_po);
    setError(null);
    try {
      const res = await fetch("/api/purchasing/po/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          no_po: po.no_po,
          rowNumber: po.rowNumber,
          status_po: action,
          expectedStatus: po.status_po,
          actor: actor.trim(),
          note,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(safeStr(json?.error) || "Gagal mengubah status PO.");
      }
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengubah status PO.");
    } finally {
      setUpdatingPo(null);
    }
  }

  function handleExportPoCsv() {
    exportToCsv({
      filename: `PO_REGISTER_${new Date().toLocaleDateString("en-CA", {
        timeZone: "Asia/Jakarta",
      })}`,
      rows: filteredPo,
      columns: [
        { header: "No. PO", value: (p) => p.no_po },
        { header: "PR ID", value: (p) => p.pr_id || "" },
        { header: "MR ID", value: (p) => p.mr_id },
        { header: "Proyek", value: (p) => p.project_id },
        { header: "Nama Proyek", value: (p) => p.nama_proyek || "" },
        { header: "Vendor ID", value: (p) => p.vendor_id },
        {
          header: "Nama Vendor",
          value: (p) => vendorMap.get(p.vendor_id)?.nama_vendor || "",
        },
        { header: "Kode Item", value: (p) => p.kode_item || "" },
        { header: "Qty PO", value: (p) => p.qty_po },
        { header: "Harga Satuan", value: (p) => p.harga_satuan },
        { header: "Diskon", value: (p) => p.diskon },
        { header: "DPP", value: (p) => p.dpp },
        { header: "PPN", value: (p) => p.ppn_11 },
        { header: "Ongkir", value: (p) => p.ongkir },
        { header: "Total PO", value: (p) => p.total_po },
        { header: "Est. Kirim", value: (p) => p.tgl_kirim_est || "" },
        { header: "Status PO", value: (p) => p.status_po },
        { header: "Status Logistik", value: (p) => p.status_terima || "" },
        { header: "Link File", value: (p) => p.file_url || "" },
      ],
    });
  }

  function handlePrintPo(targetPo?: PoEntry) {
    const chosen = targetPo ?? detailPo ?? filteredPo[0];
    if (!chosen) return;

    if (printTimerRef.current !== null) {
      window.clearTimeout(printTimerRef.current);
    }
    setDetailPo(chosen);
    printTimerRef.current = window.setTimeout(() => {
      window.print();
    }, 100);
  }

  async function handleImportPoFile(file: File | null) {
    if (!file) return;
    setImporting(true);
    setError(null);
    setImportNotice(null);

    try {
      const text = await file.text();
      const rows = parseCsvRows(text);
      if (rows.length === 0) {
        throw new Error("File CSV kosong atau tidak memiliki baris data.");
      }

      const res = await fetch("/api/purchasing/po/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows }),
      });

      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(safeStr(json?.error) || "Gagal import CSV PO.");
      }

      const errPreview =
        Array.isArray(json?.errors) && json.errors.length > 0
          ? ` — Catatan: ${json.errors.slice(0, 3).join("; ")}`
          : "";

      setImportNotice(
        `Import selesai: ${json.imported ?? 0} masuk, ${json.skipped ?? 0} dilewati (duplikat).${errPreview}`
      );
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal import CSV PO.");
    } finally {
      setImporting(false);
    }
  }

  const detailVendor = detailPo ? vendorMap.get(detailPo.vendor_id) : undefined;

  return (
    <>
      <section className="space-y-6 print:hidden">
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
              <FileText className="h-6 w-6 text-indigo-600" />
              Purchase Order (PO)
            </h1>
            <p className="text-sm text-slate-500">
              Simpan ke tab <code>{tabPoName}</code> dan sinkronkan tracking ke{" "}
              <code>LOGISTIK</code>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              <Upload className="h-3.5 w-3.5" />
              {importing ? "Importing..." : "Import CSV"}
              <input
                type="file"
                accept=".csv"
                disabled={importing}
                className="hidden"
                onChange={(e) => {
                  void handleImportPoFile(e.target.files?.[0] ?? null);
                  e.currentTarget.value = "";
                }}
              />
            </label>

            <button
              type="button"
              onClick={handleExportPoCsv}
              disabled={loading || filteredPo.length === 0}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>

            <button
              type="button"
              onClick={() => handlePrintPo()}
              disabled={loading || filteredPo.length === 0}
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
              onClick={() => openCreateModal()}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" />
              Buat PO Baru
            </button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-[11px] font-medium text-slate-500">MR Siap PO</p>
            <p className="mt-1 text-2xl font-bold text-amber-700">
              {summary?.mr_ready_po ?? approvedMrGroups.length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-[11px] font-medium text-slate-500">PO Draft</p>
            <p className="mt-1 text-2xl font-bold text-slate-700">
              {summary?.po_draft ??
                poList.filter((p) => p.status_po.toUpperCase() === "DRAFT").length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-[11px] font-medium text-slate-500">
              Menunggu Approval
            </p>
            <p className="mt-1 text-2xl font-bold text-indigo-700">
              {summary?.po_pending_approval ?? 0}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-[11px] font-medium text-slate-500">PO Terbit</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {summary?.po_issued ?? 0}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-[11px] font-medium text-slate-500">
              Total Nilai PO Aktif
            </p>
            <p className="mt-1 text-lg font-bold tabular-nums text-slate-900">
              {formatRupiah(summary?.total_po_value ?? totalNilaiPo)}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-[11px] font-medium text-slate-500">
              Belum Diterima Lengkap
            </p>
            <p className="mt-1 text-2xl font-bold text-rose-700">
              {summary?.po_not_fully_received ?? 0}
            </p>
            <p className="mt-0.5 text-[10px] text-slate-400">
              Vendor aktif: {summary?.active_vendors ?? vendors.length}
            </p>
          </div>
        </div>

        {importNotice && (
          <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            <span>{importNotice}</span>
            <button
              type="button"
              onClick={() => setImportNotice(null)}
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              Tutup
            </button>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            {error}
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Antrean MR Siap Terbit PO ({openMrList.length})
              </h2>
              {selectedMrObjects.length > 0 && (
                <p className="text-xs text-slate-600">
                  Dipilih: <strong>{selectedMrObjects.length} baris</strong> ·
                  Proyek:{" "}
                  <strong>{selectedProjects.join(", ") || "—"}</strong>
                  {hasMixedProjectSelection && (
                    <span className="ml-2 font-semibold text-rose-700">
                      (Beda proyek tidak bisa digabung)
                    </span>
                  )}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              {selectedMrObjects.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={() => setSelectedMrKeys([])}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    disabled={hasMixedProjectSelection}
                    onClick={openCombinedPoModal}
                    className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Buat PO Gabungan ({selectedMrObjects.length})
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="w-10 px-3 py-2.5 text-center">
                    <input
                      type="checkbox"
                      aria-label="Pilih semua MR siap PO"
                      checked={
                        openMrList.length > 0 &&
                        openMrList
                          .slice(0, 25)
                          .every((m) => selectedMrKeys.includes(mrKeyOf(m)))
                      }
                      onChange={() =>
                        toggleSelectAllProjectMr(openMrList.slice(0, 25))
                      }
                      className="h-4 w-4 rounded border-slate-300"
                    />
                  </th>
                  <th className="px-4 py-2.5">MR ID</th>
                  <th className="px-4 py-2.5">Proyek</th>
                  <th className="px-4 py-2.5">Item</th>
                  <th className="px-4 py-2.5 text-right">Qty Sisa</th>
                  <th className="px-4 py-2.5 text-center">Status MR</th>
                  <th className="px-4 py-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                      Memuat antrean MR...
                    </td>
                  </tr>
                ) : openMrList.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-6 text-center text-slate-400">
                      Semua MR approved sudah terikat ke PO.
                    </td>
                  </tr>
                ) : (
                  openMrList.slice(0, 25).map((m) => {
                    const checked = selectedMrKeys.includes(mrKeyOf(m));
                    const sisaDisplay =
                      typeof m.qty_sisa === "number" ? m.qty_sisa : m.qty;
                    return (
                      <tr
                        key={mrKeyOf(m)}
                        className={
                          checked ? "bg-indigo-50/40" : "hover:bg-slate-50/70"
                        }
                      >
                        <td className="px-3 py-2.5 text-center">
                          <input
                            type="checkbox"
                            aria-label={`Pilih ${m.mr_id} ${m.nama_item}`}
                            checked={checked}
                            onChange={() => toggleMrCheckbox(m)}
                            className="h-4 w-4 rounded border-slate-300"
                          />
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 font-mono text-xs font-semibold text-slate-900">
                          {m.mr_id}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-xs font-medium text-slate-700">
                          {m.project_id}
                        </td>
                        <td className="px-4 py-2.5 text-slate-800">
                          {m.nama_item || "—"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-right tabular-nums text-xs text-slate-700">
                          {sisaDisplay} {m.satuan}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-center text-xs font-semibold text-emerald-700">
                          {m.status_mr}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => openCreateModal(m)}
                            className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                          >
                            Terbitkan PO
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {pendingMrList.length > 0 && (
          <div className="overflow-hidden rounded-2xl border border-amber-200/80 bg-amber-50/30 shadow-sm">
            <div className="border-b border-amber-200/70 bg-amber-50 px-5 py-3">
              <h2 className="text-sm font-semibold text-amber-900">
                MR Menunggu Approval ({pendingMrList.length}) — belum bisa diterbitkan PO
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-amber-200/60 text-[11px] font-semibold uppercase tracking-wider text-amber-800">
                    <th className="px-4 py-2">MR ID</th>
                    <th className="px-4 py-2">Proyek</th>
                    <th className="px-4 py-2">Item</th>
                    <th className="px-4 py-2 text-right">Qty</th>
                    <th className="px-4 py-2 text-center">Status MR</th>
                    <th className="px-4 py-2 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-100 bg-white">
                  {pendingMrList.slice(0, 10).map((m, idx) => (
                    <tr key={`${m.mr_id}-${m.rowNumber}-${idx}`}>
                      <td className="whitespace-nowrap px-4 py-2 font-mono text-xs font-semibold text-slate-900">
                        {m.mr_id}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2 text-xs text-slate-700">
                        {m.project_id}
                      </td>
                      <td className="px-4 py-2 text-slate-800">
                        {m.nama_item || "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2 text-right tabular-nums text-xs text-slate-700">
                        {m.qty} {m.satuan}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2 text-center text-xs font-semibold text-amber-700">
                        {m.status_mr}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2 text-right">
                        <Link
                          href="/dashboard/purchasing/mr"
                          className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                        >
                          Review MR
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Daftar Purchase Order
              </h2>
              <p className="text-xs text-slate-500">
                Sumber: tab <code>{tabPoName}</code>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700"
              >
                <option value="ALL">Semua Status</option>
                <option value="DRAFT">DRAFT</option>
                <option value="PENDING_APPROVAL">
                  PENDING_APPROVAL / SUBMITTED
                </option>
                <option value="APPROVED">APPROVED</option>
                <option value="ISSUED">ISSUED</option>
                <option value="PARTIALLY_RECEIVED">PARTIALLY_RECEIVED</option>
                <option value="RECEIVED">RECEIVED</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari No. PO, MR, proyek, vendor..."
                  className="h-9 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">No. PO</th>
                  <th className="px-4 py-3">MR / PR</th>
                  <th className="px-4 py-3">Proyek</th>
                  <th className="px-4 py-3">Vendor</th>
                  <th className="px-4 py-3 text-right">Total PO</th>
                  <th className="px-4 py-3">Est. Kirim</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPo.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                      Belum ada PO yang cocok di {tabPoName}.
                    </td>
                  </tr>
                ) : (
                  filteredPo.map((p) => {
                    const vendor = vendorMap.get(p.vendor_id);
                    const st = safeStr(p.status_po).trim().toUpperCase();
                    const showGr =
                      Boolean(p.status_terima) && isGrValidForStatus(st);
                    const busy = updatingPo === p.no_po;

                    return (
                      <tr
                        key={`${p.rowNumber}-${p.no_po}`}
                        className="hover:bg-slate-50/70"
                      >
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold text-slate-900">
                          <button
                            type="button"
                            onClick={() => setDetailPo(p)}
                            className="text-left hover:text-indigo-600 hover:underline"
                          >
                            {p.no_po}
                          </button>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-700">
                          <div>{p.mr_id || "—"}</div>
                          {p.pr_id && (
                            <div className="text-[11px] text-slate-400">
                              PR: {p.pr_id}
                            </div>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-xs font-medium text-slate-700">
                          {p.project_id || "—"}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-700">
                          {vendor?.nama_vendor || p.vendor_id || "—"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-xs font-semibold text-slate-900">
                          {formatRupiah(p.total_po)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                          {p.tgl_kirim_est || "—"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-center">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${poStatusBadge(
                              st
                            )}`}
                          >
                            {st || "DRAFT"}
                          </span>
                          {showGr ? (
                            <div className="mt-1 text-[10px] font-medium text-emerald-700">
                              {p.status_terima}
                            </div>
                          ) : p.status_terima ? (
                            <div className="mt-1 text-[10px] font-medium text-amber-700">
                              Cek GR (PO belum ISSUED)
                            </div>
                          ) : null}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setDetailPo(p)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                              title="Lihat Detail PO"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Detail
                            </button>

                            {st === "DRAFT" && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  void handlePoStatusAction(
                                    p,
                                    "PENDING_APPROVAL"
                                  )
                                }
                                className="rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                              >
                                Submit
                              </button>
                            )}
                            {(st === "PENDING_APPROVAL" ||
                              st === "SUBMITTED") && (
                              <>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() =>
                                    void handlePoStatusAction(p, "APPROVED")
                                  }
                                  className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() =>
                                    void handlePoStatusAction(p, "CANCELLED")
                                  }
                                  className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                                >
                                  Cancel
                                </button>
                              </>
                            )}
                            {st === "APPROVED" && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  void handlePoStatusAction(p, "ISSUED")
                                }
                                className="rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                              >
                                Issue PO
                              </button>
                            )}
                            {p.file_url && /^https?:\/\//i.test(p.file_url) && (
                              <a
                                href={p.file_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50"
                              >
                                PDF
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                            {p.project_id ? (
                              <Link
                                href={`/dashboard/logistik/${encodeURIComponent(
                                  p.project_id
                                )}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                              >
                                Logistik
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </Link>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {detailPo && (
          <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs print:hidden">
            <div className="flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto bg-white p-6 shadow-2xl">
              <div className="space-y-5">
                <div className="flex items-start justify-between border-b border-slate-200 pb-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Detail Purchase Order
                    </p>
                    <h2 className="mt-0.5 font-mono text-lg font-bold text-slate-900">
                      {detailPo.no_po}
                    </h2>
                    <div className="mt-1.5 flex items-center gap-2">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${poStatusBadge(
                          detailPo.status_po
                        )}`}
                      >
                        {detailPo.status_po || "DRAFT"}
                      </span>
                      {detailPo.status_terima && (
                        <span className="text-xs text-slate-500">
                          · {detailPo.status_terima}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDetailPo(null)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs">
                  <div>
                    <span className="text-slate-400">Tanggal PO</span>
                    <p className="mt-0.5 font-medium text-slate-800">
                      {formatDateWib(detailPo.created_at)}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-400">Buyer / Prepared By</span>
                    <p className="mt-0.5 font-medium text-slate-800">
                      {detailPo.created_by || "—"}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-400">Proyek</span>
                    <p className="mt-0.5 font-medium text-slate-800">
                      {detailPo.project_id || "—"}
                      {detailPo.nama_proyek ? ` — ${detailPo.nama_proyek}` : ""}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-400">Referensi MR / PR</span>
                    <p className="mt-0.5 font-medium text-slate-800">
                      {detailPo.mr_id || "—"}
                      {detailPo.pr_id ? ` / ${detailPo.pr_id}` : ""}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <span className="text-slate-400">Vendor</span>
                    <p className="mt-0.5 font-medium text-slate-800">
                      {detailVendor?.nama_vendor || detailPo.vendor_id || "—"}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-400">Estimasi Kirim</span>
                    <p className="mt-0.5 font-medium text-slate-800">
                      {detailPo.tgl_kirim_est || "—"}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-400">Jumlah Item / Qty</span>
                    <p className="mt-0.5 font-medium text-slate-800">
                      {detailPo.item_count ?? detailPo.items?.length ?? 1} item ·{" "}
                      {detailPo.qty_po}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-400">Payment Terms</span>
                    <p className="mt-0.5 font-medium text-slate-800">
                      {detailPo.payment_terms || "—"}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-400">Quotation No</span>
                    <p className="mt-0.5 font-medium text-slate-800">
                      {detailPo.quotation_no || "—"}
                    </p>
                  </div>
                  {detailPo.delivery_address && (
                    <div className="col-span-2">
                      <span className="text-slate-400">Alamat Kirim</span>
                      <p className="mt-0.5 font-medium text-slate-800">
                        {detailPo.delivery_address}
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-2 rounded-2xl border border-slate-200 p-4 text-xs">
                  <h3 className="font-semibold text-slate-900">Rincian Nilai</h3>
                  <div className="flex justify-between text-slate-600">
                    <span>Diskon</span>
                    <span className="font-mono">
                      {formatRupiah(detailPo.diskon)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>DPP</span>
                    <span className="font-mono">{formatRupiah(detailPo.dpp)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>PPN</span>
                    <span className="font-mono">
                      {formatRupiah(detailPo.ppn_11)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Ongkir</span>
                    <span className="font-mono">
                      {formatRupiah(detailPo.ongkir)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-slate-900">
                    <span>Total PO</span>
                    <span className="font-mono text-indigo-700">
                      {formatRupiah(detailPo.total_po)}
                    </span>
                  </div>
                </div>

                {detailPo.is_incomplete && (
                  <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
                    PO ini ditandai <strong>INCOMPLETE_ITEMS</strong> — cek
                    rincian item di <code>PO_ITEMS</code> sebelum approve/issue.
                  </div>
                )}

                <div className="rounded-xl border border-slate-200 p-3">
                  <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-700">
                    <span>Rincian Item PO ({detailPo.items?.length ?? 0})</span>
                    <span>Revisi: #{detailPo.revision_no ?? 0}</span>
                  </div>
                  {detailPo.items && detailPo.items.length > 0 ? (
                    <div className="divide-y divide-slate-100 text-xs">
                      {detailPo.items.map((it) => (
                        <div
                          key={`${it.no_po}-${it.line_no}`}
                          className="flex items-center justify-between py-1.5"
                        >
                          <div>
                            <p className="font-medium text-slate-900">
                              {it.line_no}. {it.nama_item || it.kode_item}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              MR: {it.mr_id || "—"} · {it.satuan || "UNIT"} ·{" "}
                              {formatRupiah(it.harga_satuan)}
                            </p>
                          </div>
                          <span className="font-semibold tabular-nums text-slate-800">
                            {it.qty_po}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">
                      Rincian baris belum tercatat di PO_ITEMS.
                    </p>
                  )}
                </div>

                {detailPo.audit_log && (
                  <div className="rounded-xl bg-slate-50 p-3 text-[11px] text-slate-600">
                    <p className="mb-1 font-semibold text-slate-700">
                      Riwayat Audit / Approval
                    </p>
                    <p className="break-words">{detailPo.audit_log}</p>
                  </div>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 print:hidden">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handlePrintPo(detailPo)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print PO
                  </button>
                  {detailPo.file_url && /^https?:\/\//i.test(detailPo.file_url) && (
                    <a
                      href={detailPo.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-indigo-600 hover:bg-indigo-50"
                    >
                      Buka PDF
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>

                {detailPo.project_id && (
                  <Link
                    href={`/dashboard/logistik/${encodeURIComponent(
                      detailPo.project_id
                    )}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    Buka Logistik
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}

        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
            <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h2 className="text-lg font-bold text-slate-900">Terbitkan PO</h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-4 space-y-4 text-sm">
                {formError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                    {formError}
                  </div>
                )}

                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    Pilih Material Request (MR) Utama *
                  </span>
                  <select
                    value={selectedMrId}
                    onChange={(e) => handleSelectMainMr(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3"
                  >
                    <option value="">-- Pilih MR Approved --</option>
                    {approvedMrGroups.map((g) => (
                      <option key={g.mr_id} value={g.mr_id}>
                        {g.mr_id} · {g.project_id} · {g.totalItems} item
                      </option>
                    ))}
                  </select>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Memilih MR utama otomatis memuat semua item MR tersebut ke
                    daftar PO.
                  </p>
                </label>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs font-medium text-slate-600">
                      Vendor / Supplier *
                    </span>
                    <select
                      value={vendorId}
                      onChange={(e) => setVendorId(e.target.value)}
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3"
                    >
                      <option value="">-- Pilih Vendor --</option>
                      {vendors.map((v) => (
                        <option key={v.vendor_id} value={v.vendor_id}>
                          {v.vendor_id} — {v.nama_vendor}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-xs font-medium text-slate-600">
                      Nomor PO (Opsional)
                    </span>
                    <input
                      type="text"
                      value={noPo}
                      onChange={(e) => setNoPo(e.target.value)}
                      placeholder="Auto-generate jika kosong"
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                    />
                  </label>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs font-medium text-slate-600">
                      PR ID (Opsional)
                    </span>
                    <input
                      type="text"
                      value={prId}
                      onChange={(e) => setPrId(e.target.value)}
                      placeholder="PR-..."
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-medium text-slate-600">
                      Kode Item Utama (Opsional)
                    </span>
                    <input
                      type="text"
                      value={kodeItem}
                      onChange={(e) => setKodeItem(e.target.value)}
                      placeholder="MAT-..."
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                    />
                  </label>
                </div>

                <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-3">
                  <p className="text-xs font-semibold text-indigo-900">
                    Gabung MR Lain (Proyek Sama)
                  </p>
                  <p className="mt-0.5 text-[11px] text-indigo-700">
                    Pilih MR lain di proyek yang sama untuk digabungkan ke PO ini.
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {approvedMrGroups
                      .filter((g) => {
                        const mainProj =
                          mrItems.find((m) => m.mr_id === selectedMrId)
                            ?.project_id || "";
                        return (
                          g.mr_id !== selectedMrId &&
                          (!mainProj || g.project_id === mainProj)
                        );
                      })
                      .map((g) => (
                        <button
                          key={g.mr_id}
                          type="button"
                          onClick={() => handleMergeMrIntoPo(g.mr_id)}
                          className="rounded-lg border border-indigo-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                        >
                          + {g.mr_id} ({g.totalItems} item)
                        </button>
                      ))}
                  </div>
                </div>

                <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        Detail Item PO ({poLines.length} baris)
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        Satu PO bisa memuat banyak item atau memecah sisa qty MR.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setPoLines((prev) => [...prev, createLineFromMr()])
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      + Baris Manual
                    </button>
                  </div>

                  {multiCalc.lines.map((line, idx) => (
                    <div
                      key={line.id}
                      className={`space-y-2.5 rounded-xl border bg-white p-3 ${
                        line.isOver
                          ? "border-rose-300 ring-1 ring-rose-200"
                          : "border-slate-200"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-700">
                          Item #{idx + 1}{" "}
                          {line.mr_id
                            ? `· Ref ${line.mr_id} (Sisa: ${line.qty_sisa} ${line.satuan})`
                            : ""}
                        </span>
                        {poLines.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setPoLines((prev) =>
                                prev.filter((x) => x.id !== line.id)
                              )
                            }
                            className="text-xs font-medium text-rose-600 hover:underline"
                          >
                            Hapus
                          </button>
                        )}
                      </div>

                      <div className="grid gap-2 sm:grid-cols-4">
                        <input
                          type="text"
                          value={line.kode_item}
                          onChange={(e) =>
                            setPoLines((prev) =>
                              prev.map((x) =>
                                x.id === line.id
                                  ? { ...x, kode_item: e.target.value }
                                  : x
                              )
                            )
                          }
                          placeholder="Kode item"
                          className="h-9 min-w-0 rounded-lg border border-slate-200 px-2.5 text-xs"
                        />
                        <input
                          type="text"
                          value={line.nama_item}
                          onChange={(e) =>
                            setPoLines((prev) =>
                              prev.map((x) =>
                                x.id === line.id
                                  ? { ...x, nama_item: e.target.value }
                                  : x
                              )
                            )
                          }
                          placeholder="Nama barang *"
                          className="h-9 min-w-0 rounded-lg border border-slate-200 px-2.5 text-xs sm:col-span-2"
                        />
                        <input
                          type="text"
                          value={line.satuan}
                          onChange={(e) =>
                            setPoLines((prev) =>
                              prev.map((x) =>
                                x.id === line.id
                                  ? { ...x, satuan: e.target.value }
                                  : x
                              )
                            )
                          }
                          placeholder="Satuan"
                          className="h-9 min-w-0 rounded-lg border border-slate-200 px-2.5 text-xs"
                        />
                      </div>

                      <div className="grid gap-2 sm:grid-cols-5">
                        <input
                          type="number"
                          step="any"
                          min="0.01"
                          value={line.qty_po}
                          onChange={(e) =>
                            setPoLines((prev) =>
                              prev.map((x) =>
                                x.id === line.id
                                  ? { ...x, qty_po: e.target.value }
                                  : x
                              )
                            )
                          }
                          placeholder="Qty PO"
                          className="h-9 min-w-0 rounded-lg border border-slate-200 px-2.5 text-xs"
                        />
                        <input
                          type="number"
                          step="any"
                          min="0"
                          value={line.harga_satuan}
                          onChange={(e) =>
                            setPoLines((prev) =>
                              prev.map((x) =>
                                x.id === line.id
                                  ? { ...x, harga_satuan: e.target.value }
                                  : x
                              )
                            )
                          }
                          placeholder="Harga satuan"
                          className="h-9 min-w-0 rounded-lg border border-slate-200 px-2.5 text-xs"
                        />
                        <input
                          type="number"
                          step="any"
                          min="0"
                          value={line.diskon_rp}
                          onChange={(e) =>
                            setPoLines((prev) =>
                              prev.map((x) =>
                                x.id === line.id
                                  ? { ...x, diskon_rp: e.target.value }
                                  : x
                              )
                            )
                          }
                          placeholder="Diskon (Rp)"
                          className="h-9 min-w-0 rounded-lg border border-slate-200 px-2.5 text-xs"
                        />
                        <select
                          value={line.tax_mode}
                          onChange={(e) =>
                            setPoLines((prev) =>
                              prev.map((x) =>
                                x.id === line.id
                                  ? {
                                      ...x,
                                      tax_mode: e.target
                                        .value as PoLineDraft["tax_mode"],
                                    }
                                  : x
                              )
                            )
                          }
                          className="h-9 min-w-0 rounded-lg border border-slate-200 bg-white px-2 text-xs"
                        >
                          <option value="EXCLUDE_PPN">PPN Eksklusif</option>
                          <option value="INCLUDE_PPN">PPN Inklusif</option>
                          <option value="NON_PKP">Non-PPN</option>
                        </select>
                        <div className="flex min-w-0 items-center justify-end rounded-lg bg-slate-50 px-2.5 font-mono text-xs font-semibold text-slate-800">
                          {formatRupiah(line.subtotalLine)}
                        </div>
                      </div>

                      {line.isOver && (
                        <p className="text-[11px] font-medium text-rose-700">
                          Qty PO melebihi sisa MR ({line.qty_sisa} {line.satuan}).
                        </p>
                      )}
                    </div>
                  ))}

                  {multiCalc.hasOverOrder && (
                    <div className="space-y-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                      <label className="flex items-center gap-2 font-semibold">
                        <input
                          type="checkbox"
                          checked={overOrderAuthorized}
                          onChange={(e) =>
                            setOverOrderAuthorized(e.target.checked)
                          }
                        />
                        Otorisasi khusus: izinkan Qty PO melebihi sisa MR
                      </label>
                      <input
                        type="text"
                        value={overOrderReason}
                        onChange={(e) => setOverOrderReason(e.target.value)}
                        placeholder="Wajib isi alasan over-order..."
                        className="h-9 w-full rounded-lg border border-rose-200 bg-white px-3 text-xs text-slate-900"
                      />
                    </div>
                  )}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs font-medium text-slate-600">
                      Ongkir (Rp)
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={ongkir}
                      onChange={(e) => setOngkir(e.target.value)}
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                    />
                  </label>
                  <div className="flex items-end">
                    <label className="inline-flex h-10 cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={kenaPpn}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setKenaPpn(checked);
                          setPoLines((prev) =>
                            prev.map((l) => ({
                              ...l,
                              tax_mode: checked ? "EXCLUDE_PPN" : "NON_PKP",
                            }))
                          );
                        }}
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                      />
                      Default PPN ({Math.round(EFFECTIVE_PPN_RATE * 100)}%)
                    </label>
                  </div>
                </div>

                <div className="grid gap-2 rounded-xl bg-slate-50 p-3 font-mono text-xs ring-1 ring-slate-200/70 sm:grid-cols-4">
                  <div>
                    <span className="text-slate-500">DPP</span>
                    <div className="font-bold text-slate-900">
                      {formatRupiah(multiCalc.dppTotal)}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-500">PPN</span>
                    <div className="font-bold text-slate-900">
                      {formatRupiah(multiCalc.ppnTotal)}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-500">Ongkir</span>
                    <div className="font-bold text-slate-900">
                      {formatRupiah(multiCalc.ongkir)}
                    </div>
                  </div>
                  <div>
                    <span className="text-indigo-700">Grand Total</span>
                    <div className="font-bold text-indigo-700">
                      {formatRupiah(multiCalc.grandTotal)}
                    </div>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <label className="block">
                    <span className="text-xs font-medium text-slate-600">
                      Payment Terms
                    </span>
                    <input
                      type="text"
                      value={paymentTerms}
                      onChange={(e) => setPaymentTerms(e.target.value)}
                      placeholder="NET 30"
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-medium text-slate-600">
                      Quotation No
                    </span>
                    <input
                      type="text"
                      value={quotationNo}
                      onChange={(e) => setQuotationNo(e.target.value)}
                      placeholder="QUO-..."
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-medium text-slate-600">
                      Prepared By
                    </span>
                    <input
                      type="text"
                      value={preparedBy}
                      onChange={(e) => setPreparedBy(e.target.value)}
                      placeholder="Nama PIC Purchasing"
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="text-xs font-medium text-slate-600">
                    Delivery Address
                  </span>
                  <input
                    type="text"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Alamat lokasi proyek / gudang"
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs font-medium text-slate-600">
                      Estimasi Tgl Kirim
                    </span>
                    <input
                      type="date"
                      value={tglKirimEst}
                      onChange={(e) => setTglKirimEst(e.target.value)}
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-medium text-slate-600">
                      Link File PO (Google Drive / PDF)
                    </span>
                    <input
                      type="url"
                      value={fileUrl}
                      onChange={(e) => setFileUrl(e.target.value)}
                      placeholder="https://drive.google.com/..."
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap justify-end gap-2 border-t border-slate-200 pt-4">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="h-9 rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void submitPo("DRAFT")}
                    className="h-9 rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
                  >
                    {saving ? "Menyimpan..." : "Simpan Draft"}
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void submitPo("PENDING_APPROVAL")}
                    className="h-9 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    {saving ? "Mengirim..." : "Submit Approval"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {detailPo && (
        <PoPrintDocument
          noPo={detailPo.no_po}
          tanggalPo={formatDateWib(detailPo.created_at)}
          projectId={detailPo.project_id}
          projectName={detailPo.nama_proyek || ""}
          mrRef={
            detailPo.items && detailPo.items.length > 0
              ? Array.from(
                  new Set(detailPo.items.map((it) => it.mr_id).filter(Boolean))
                ).join(", ") || detailPo.mr_id
              : detailPo.mr_id
          }
          statusPo={detailPo.status_po}
          revisionNo={detailPo.revision_no}
          vendorName={detailVendor?.nama_vendor || detailPo.vendor_id}
          vendorId={detailPo.vendor_id}
          vendorAddress={detailVendor?.alamat || ""}
          paymentTerms={detailPo.payment_terms}
          quotationNo={detailPo.quotation_no}
          deliveryAddress={detailPo.delivery_address}
          estDelivery={detailPo.tgl_kirim_est}
          preparedBy={detailPo.created_by}
          items={
            detailPo.items && detailPo.items.length > 0
              ? detailPo.items.map((it) => ({
                  ...it,
                  kode_item: it.kode_item || "",
                }))
              : [
                  {
                    line_no: 1,
                    mr_id: detailPo.mr_id,
                    kode_item: detailPo.kode_item || "",
                    nama_item: detailPo.kode_item || detailPo.mr_id,
                    satuan: "UNIT",
                    qty_po: detailPo.qty_po,
                    harga_satuan: detailPo.harga_satuan,
                    diskon_rp: detailPo.diskon,
                  },
                ]
          }
          diskon={detailPo.diskon}
          dpp={detailPo.dpp}
          ppn={detailPo.ppn_11}
          ongkir={detailPo.ongkir}
          grandTotal={detailPo.total_po}
          fmtRupiah={formatRupiah}
        />
      )}
    </>
  );
}

export default function PurchaseOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500">
          Memuat halaman Purchase Order...
        </div>
      }
    >
      <PurchaseOrderContent />
    </Suspense>
  );
}
