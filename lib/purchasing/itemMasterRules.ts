export type ItemType = "MATERIAL" | "JASA" | "ALAT" | "SUBKON";

export type ItemCategory =
  | "Baja & Besi"
  | "Semen & Beton"
  | "Kabel & Elektrikal"
  | "Pipa & Plumbing"
  | "Cat & Finishing"
  | "BBM & Pelumas"
  | "APD & K3L"
  | "Tools & Consumables"
  | "Sewa Alat & Heavy Equipment"
  | "Pembelian Alat & Equipment"
  | "Jasa Profesional"
  | "Jasa & Subkontraktor"
  | "Umum / Lainnya";

export type ItemStatus = "Active" | "Inactive" | "Pending Review";

export const ITEM_TYPES: ItemType[] = [
  "MATERIAL",
  "JASA",
  "ALAT",
  "SUBKON",
];

export const ITEM_CATEGORIES: ItemCategory[] = [
  "Baja & Besi",
  "Semen & Beton",
  "Kabel & Elektrikal",
  "Pipa & Plumbing",
  "Cat & Finishing",
  "BBM & Pelumas",
  "APD & K3L",
  "Tools & Consumables",
  "Sewa Alat & Heavy Equipment",
  "Pembelian Alat & Equipment",
  "Jasa Profesional",
  "Jasa & Subkontraktor",
  "Umum / Lainnya",
];

export const ITEM_STATUSES: ItemStatus[] = [
  "Pending Review",
  "Active",
  "Inactive",
];

// Satuan dasar item
export const ITEM_UNITS: string[] = [
  "unit",
  "set",
  "pcs",
  "batang",
  "sak",
  "kg",
  "ton",
  "m",
  "m2",
  "m3",
  "liter",
  "roll",
  "pack",
  "dus",
  "lembar",
  "ls",
  "hari",
  "jam",
  "bulan",
];

// Kode biaya proyek
export const COST_CODES: string[] = [
  "CC-STR-01 (Struktur)",
  "CC-MEP-02 (MEP)",
  "CC-ARC-03 (Arsitektur)",
  "CC-SIP-04 (Sipil & Tanah)",
  "CC-K3L-05 (K3L & SMKK)",
  "CC-GEN-99 (Umum / Overhead)",
];

// Rekomendasi akun COA.
// Hanya sebagai saran awal, bukan penentuan akun final.
export const CATEGORY_COA_RECOMMENDATION: Record<ItemCategory, string> = {
  "Baja & Besi": "5110-MAT-BAJA",
  "Semen & Beton": "5110-MAT-BETON",
  "Kabel & Elektrikal": "5120-MAT-MEP",
  "Pipa & Plumbing": "5120-MAT-PLB",
  "Cat & Finishing": "5130-MAT-FIN",
  "BBM & Pelumas": "5140-BBM",
  "APD & K3L": "5410-K3L",
  "Tools & Consumables": "5990-UMUM",
  "Sewa Alat & Heavy Equipment": "5210-SEWA-ALAT",
  "Pembelian Alat & Equipment": "5990-UMUM",
  "Jasa Profesional": "5310-SUBKON",
  "Jasa & Subkontraktor": "5310-SUBKON",
  "Umum / Lainnya": "5990-UMUM",
};

// Aturan klasifikasi otomatis.
// Hasilnya hanya rekomendasi dan tetap bisa diubah oleh user.
const RULES: Array<{
  category: ItemCategory;
  type: ItemType;
  keywords: string[];
}> = [
  {
    category: "BBM & Pelumas",
    type: "MATERIAL",
    keywords: [
      "solar", "bbm", "dexlite", "pertamina",
      "oli", "pelumas", "grease", "bensin",
    ],
  },
  {
    category: "Baja & Besi",
    type: "MATERIAL",
    keywords: [
      "besi", "ulir", "polos", "wf", "h-beam",
      "baja", "plat", "wiremesh", "hollow", "baut",
    ],
  },
  {
    category: "Semen & Beton",
    type: "MATERIAL",
    keywords: [
      "semen", "readymix", "ready mix", "beton",
      "pasir", "split", "koral", "grouting",
    ],
  },
  {
    category: "Kabel & Elektrikal",
    type: "MATERIAL",
    keywords: [
      "kabel", "nym", "nyy", "mcb", "panel",
      "lampu", "conduit", "trafo", "grounding",
    ],
  },
  {
    category: "Pipa & Plumbing",
    type: "MATERIAL",
    keywords: [
      "pipa", "pvc", "hdpe", "ppr",
      "valve", "fitting", "kran", "pompa",
    ],
  },
  {
    category: "Cat & Finishing",
    type: "MATERIAL",
    keywords: [
      "cat", "thinner", "plamir", "epoxy",
      "keramik", "granit", "gypsum", "sealant",
    ],
  },
  {
    category: "APD & K3L",
    type: "MATERIAL",
    keywords: [
      "helm", "safety", "sepatu", "rompi",
      "apar", "harness", "sarung tangan",
      "rambu", "apd",
    ],
  },
  {
    category: "Tools & Consumables",
    type: "MATERIAL",
    keywords: [
      "gerinda", "mata bor", "obeng", "tang",
      "kunci pas", "amplas", "elektroda las",
      "kawat las", "cutting wheel",
    ],
  },
  {
    category: "Sewa Alat & Heavy Equipment",
    type: "ALAT",
    keywords: [
      "sewa excavator", "sewa crane", "sewa genset",
      "sewa scaffolding", "sewa dump truck",
      "sewa stamper", "sewa vibro", "rental alat",
    ],
  },
  {
    category: "Pembelian Alat & Equipment",
    type: "ALAT",
    keywords: [
      "pembelian excavator", "beli genset",
      "mesin las", "kompresor", "mesin potong",
      "alat ukur", "theodolite", "total station",
    ],
  },
  {
    category: "Jasa Profesional",
    type: "JASA",
    keywords: [
      "konsultan", "desain", "perencanaan",
      "supervisi", "audit", "sertifikasi",
      "pengujian laboratorium", "jasa inspeksi",
    ],
  },
  {
    category: "Jasa & Subkontraktor",
    type: "SUBKON",
    keywords: [
      "subkon", "mandor", "upah", "borongan",
      "instalasi", "fabrikasi", "pekerjaan sipil",
      "pekerjaan struktur", "pekerjaan mekanikal",
      "pekerjaan elektrikal",
    ],
  },
];

export function recommendItemClassification(
  namaItem: string,
  spesifikasi = ""
) {
  const hay = `${namaItem} ${spesifikasi}`.toLowerCase();

  for (const rule of RULES) {
    if (rule.keywords.some((keyword) => hay.includes(keyword))) {
      return {
        jenisItem: rule.type,
        kategori: rule.category,
        coaMapping: CATEGORY_COA_RECOMMENDATION[rule.category],
      };
    }
  }

  return {
    jenisItem: "MATERIAL" as ItemType,
    kategori: "Umum / Lainnya" as ItemCategory,
    coaMapping: CATEGORY_COA_RECOMMENDATION["Umum / Lainnya"],
  };
}

// Membuat kode Item Master.
// Parameter seq harus diberikan oleh backend/database
// dengan mekanisme sequence yang aman dari duplikasi.
export function buildItemMasterCode(
  jenisItem: ItemType,
  seq: number,
  date = new Date()
): string {
  if (!Number.isInteger(seq) || seq < 1) {
    throw new Error("Sequence item harus berupa bilangan bulat positif.");
  }

  const prefixMap: Record<ItemType, string> = {
    MATERIAL: "MAT",
    JASA: "JAS",
    ALAT: "ALT",
    SUBKON: "SBK",
  };

  const yearMonth = `${String(date.getFullYear()).slice(-2)}${String(
    date.getMonth() + 1
  ).padStart(2, "0")}`;

  return `BBM-${prefixMap[jenisItem]}-${yearMonth}-${String(seq).padStart(4, "0")}`;
}
