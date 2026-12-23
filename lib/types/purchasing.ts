export type PurchasingStatus =
  | "DONE"
  | "PENDING"
  | "OPEN"
  | "PROCESS"
  | "PARTIAL"
  | string;

export type PurchasingSummary = {
  project_id: string;
  project_name?: string;
  jumlahItem: number;
  status: PurchasingStatus;
  // Opsional untuk pengembangan tahap berikutnya (PO, nilai, penerimaan)
  jumlahPo?: number;
  totalNilaiPo?: number;
  statusTerima?: "BELUM" | "PARTIAL" | "FULL" | string;
};
