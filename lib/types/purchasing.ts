export type PurchasingStatus =
  | "DONE"
  | "PARTIAL"
  | "ORDERED"
  | "PENDING"
  | string;

export type PurchasingSummary = {
  project_id: string;
  project_name?: string;
  jumlahItem: number;
  receivedCount?: number;
  orderedCount?: number;
  pendingCount?: number;
  progressPercent?: number;
  status: PurchasingStatus;
  // Opsional untuk pengembangan tahap PO & Surat Jalan
  jumlahPo?: number;
  totalNilaiPo?: number;
  statusTerima?: "BELUM" | "PARTIAL" | "FULL" | string;
};

export type MaterialRequestRow = {
  rowNumber: number; // Nomor baris asli di Google Sheets (untuk update PATCH nanti)
  req_id: string;
  project_id: string;
  status: string;
  fields: Record<string, string>;
};

export type MaterialRequestDetailResponse = {
  project_id: string;
  headers: string[];
  totalItem: number;
  summary: {
    received: number;
    ordered: number;
    pending: number;
    progressPercent: number;
    status: PurchasingStatus;
  };
  items: MaterialRequestRow[];
};
