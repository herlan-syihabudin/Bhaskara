export const BBM_ROLES = [
  "DIREKTUR",
  "FINANCE_ACCOUNTING",
  "ADMIN_DOCUMENT_CONTROL",
  "PROJECT_MANAGER",
  "ENGINEERING_ESTIMATOR",
  "PROCUREMENT",
  "HR_GA",
  "STAFF_OPERASIONAL",
  "MARKETING",
  "WAREHOUSE",
] as const;

export type BbmRole = (typeof BBM_ROLES)[number];

export type Permission =
  | "scm:dashboard:view"
  | "mr:view"
  | "mr:create"
  | "mr:review"
  | "rfq:manage"
  | "vendor:view"
  | "vendor:manage"
  | "vendor:bank:view"
  | "item:view"
  | "item:manage"
  | "po:view"
  | "po:create"
  | "po:approve"
  | "po:issue"
  | "po:cancel"
  | "logistics:view"
  | "logistics:update"
  | "gr:create"
  | "inventory:view"
  | "inventory:manage"
  | "invoice:view"
  | "invoice:verify"
  | "ap:approve"
  | "admin:users:manage";

/**
 * Prinsip Least Privilege & Segregation of Duties (SoD):
 * - DIREKTUR: Otoritas eksekutif & approval strategis; TIDAK membuat PO/MR/GR operasional harian
 *   dan TIDAK mengelola akun pengguna sendiri tanpa fungsi HR/Admin (atau pisahkan via izin eksplisit).
 * - PROCUREMENT: Mengelola MR review, RFQ, vendor, item, dan pembuatan/penerbitan PO;
 *   TIDAK dapat menyetujui PO sendiri (no po:approve), TIDAK melihat rekening bank sensitif
 *   (no vendor:bank:view), TIDAK menerima barang/GR (no gr:create), dan TIDAK memverifikasi invoice.
 * - HR_GA: Mengelola kebutuhan operasional internal (mr:create) & provisioning akun karyawan
 *   (admin:users:manage); TIDAK memiliki akses transaksi PO/Vendor/Invoice/Warehouse.
 * - WAREHOUSE: Mengelola penerimaan barang (gr:create), update logistik pengiriman, dan stok;
 *   TIDAK membuat/menyetujui PO dan TIDAK memverifikasi invoice/AP.
 */
export const ROLE_PERMISSIONS: Record<BbmRole, Permission[]> = {
  DIREKTUR: [
    "scm:dashboard:view",
    "mr:view",
    "mr:review",
    "vendor:view",
    "vendor:bank:view",
    "item:view",
    "po:view",
    "po:approve",
    "po:cancel",
    "logistics:view",
    "inventory:view",
    "invoice:view",
    "ap:approve",
  ],
  FINANCE_ACCOUNTING: [
    "scm:dashboard:view",
    "vendor:view",
    "vendor:bank:view",
    "po:view",
    "logistics:view",
    "invoice:view",
    "invoice:verify",
    "ap:approve",
  ],
  ADMIN_DOCUMENT_CONTROL: [
    "scm:dashboard:view",
    "mr:view",
    "vendor:view",
    "item:view",
    "po:view",
    "logistics:view",
    "invoice:view",
  ],
  PROJECT_MANAGER: [
    "scm:dashboard:view",
    "mr:view",
    "mr:create",
    "mr:review",
    "item:view",
    "po:view",
    "logistics:view",
    "gr:create",
    "inventory:view",
  ],
  ENGINEERING_ESTIMATOR: [
    "mr:view",
    "mr:create",
    "item:view",
    "item:manage",
    "po:view",
  ],
  PROCUREMENT: [
    "scm:dashboard:view",
    "mr:view",
    "mr:review",
    "rfq:manage",
    "vendor:view",
    "vendor:manage",
    "item:view",
    "item:manage",
    "po:view",
    "po:create",
    "po:issue",
    "logistics:view",
  ],
  HR_GA: [
    "mr:view",
    "mr:create",
    "admin:users:manage",
  ],
  STAFF_OPERASIONAL: [
    "mr:view",
    "mr:create",
    "item:view",
    "logistics:view",
  ],
  MARKETING: [
    "mr:view",
    "mr:create",
  ],
  WAREHOUSE: [
    "scm:dashboard:view",
    "mr:view",
    "item:view",
    "po:view",
    "logistics:view",
    "logistics:update",
    "gr:create",
    "inventory:view",
    "inventory:manage",
  ],
};

export function isValidBbmRole(value: unknown): value is BbmRole {
  return BBM_ROLES.includes(String(value ?? "").trim().toUpperCase() as BbmRole);
}

export function normalizeBbmRole(value: unknown): BbmRole | null {
  const s = String(value ?? "").trim().toUpperCase();
  return isValidBbmRole(s) ? s : null;
}

export function hasPermission(role: BbmRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}
