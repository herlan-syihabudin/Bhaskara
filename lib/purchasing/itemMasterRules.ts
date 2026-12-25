export type ItemType = "MATERIAL" | "JASA" | "ALAT" | "SUBKON";

export type ItemCategory =
  | "Baja & Besi"
  | "Semen, Beton & Agregat"
  | "Elektrikal"
  | "Mekanikal"
  | "Plumbing & Perpipaan"
  | "Arsitektur & Finishing"
  | "Sipil & Infrastruktur"
  | "BBM & Pelumas"
  | "APD & K3"
  | "Tools & Consumables"
  | "Alat & Equipment"
  | "Sewa Alat & Kendaraan"
  | "Jasa Profesional"
  | "Jasa & Subkontraktor"
  | "Umum & Operasional";

export type ItemStatus = "Active" | "Inactive" | "Pending Review";

export type PriceTaxMode = "EXCLUDE_PPN" | "INCLUDE_PPN";

export const EFFECTIVE_PPN_RATE = 0.11;

export const ITEM_TYPES: ItemType[] = [
  "MATERIAL",
  "JASA",
  "ALAT",
  "SUBKON",
];

export const ITEM_CATEGORIES: ItemCategory[] = [
  "Baja & Besi",
  "Semen, Beton & Agregat",
  "Elektrikal",
  "Mekanikal",
  "Plumbing & Perpipaan",
  "Arsitektur & Finishing",
  "Sipil & Infrastruktur",
  "BBM & Pelumas",
  "APD & K3",
  "Tools & Consumables",
  "Alat & Equipment",
  "Sewa Alat & Kendaraan",
  "Jasa Profesional",
  "Jasa & Subkontraktor",
  "Umum & Operasional",
];

export const ITEM_STATUSES: ItemStatus[] = [
  "Pending Review",
  "Active",
  "Inactive",
];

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

export const COST_CODES: string[] = [
  "CC-STR-01 (Struktur)",
  "CC-MEP-02 (MEP)",
  "CC-ARC-03 (Arsitektur)",
  "CC-SIP-04 (Sipil & Tanah)",
  "CC-K3L-05 (K3L & SMKK)",
  "CC-GEN-99 (Umum / Overhead)",
];

// Rekomendasi awal COA (tetap divalidasi Finance)
export const CATEGORY_COA_RECOMMENDATION: Record<ItemCategory, string> = {
  "Baja & Besi": "5110-MAT-BAJA",
  "Semen, Beton & Agregat": "5110-MAT-BETON",
  Elektrikal: "5120-MAT-MEP",
  Mekanikal: "5120-MAT-MEP",
  "Plumbing & Perpipaan": "5120-MAT-PLB",
  "Arsitektur & Finishing": "5130-MAT-FIN",
  "Sipil & Infrastruktur": "5110-MAT-SIPIL",
  "BBM & Pelumas": "5140-BBM",
  "APD & K3": "5410-K3L",
  "Tools & Consumables": "5990-UMUM",
  "Alat & Equipment": "5990-UMUM",
  "Sewa Alat & Kendaraan": "5210-SEWA-ALAT",
  "Jasa Profesional": "5310-SUBKON",
  "Jasa & Subkontraktor": "5310-SUBKON",
  "Umum & Operasional": "5990-UMUM",
};

// Saran default jenis item berdasarkan kategori
export const CATEGORY_DEFAULT_TYPE: Record<ItemCategory, ItemType> = {
  "Baja & Besi": "MATERIAL",
  "Semen, Beton & Agregat": "MATERIAL",
  Elektrikal: "MATERIAL",
  Mekanikal: "MATERIAL",
  "Plumbing & Perpipaan": "MATERIAL",
  "Arsitektur & Finishing": "MATERIAL",
  "Sipil & Infrastruktur": "MATERIAL",
  "BBM & Pelumas": "MATERIAL",
  "APD & K3": "MATERIAL",
  "Tools & Consumables": "MATERIAL",
  "Alat & Equipment": "ALAT",
  "Sewa Alat & Kendaraan": "ALAT",
  "Jasa Profesional": "JASA",
  "Jasa & Subkontraktor": "SUBKON",
  "Umum & Operasional": "MATERIAL",
};

const RULES: Array<{
  category: ItemCategory;
  type: ItemType;
  keywords: string[];
}> = [
  {
    category: "BBM & Pelumas",
    type: "MATERIAL",
    keywords: [
      "solar",
      "bbm",
      "dexlite",
      "pertamina",
      "oli",
      "pelumas",
      "grease",
      "bensin",
    ],
  },
  {
    category: "Baja & Besi",
    type: "MATERIAL",
    keywords: [
      "besi",
      "ulir",
      "polos",
      "wf",
      "h-beam",
      "baja",
      "plat",
      "wiremesh",
      "hollow",
      "baut",
    ],
  },
  {
    category: "Semen, Beton & Agregat",
    type: "MATERIAL",
    keywords: [
      "semen",
      "readymix",
      "ready mix",
      "beton",
      "pasir",
      "split",
      "koral",
      "grouting",
    ],
  },
  {
    category: "Elektrikal",
    type: "MATERIAL",
    keywords: [
      "kabel",
      "nym",
      "nyy",
      "mcb",
      "panel",
      "lampu",
      "conduit",
      "trafo",
      "grounding",
    ],
  },
  {
    category: "Mekanikal",
    type: "MATERIAL",
    keywords: [
      "pompa",
      "motor",
      "mesin",
      "hvac",
      "chiller",
      "blower",
      "ducting",
    ],
  },
  {
    category: "Plumbing & Perpipaan",
    type: "MATERIAL",
    keywords: ["pipa", "pvc", "hdpe", "ppr", "valve", "fitting", "kran"],
  },
  {
    category: "Arsitektur & Finishing",
    type: "MATERIAL",
    keywords: [
      "cat",
      "thinner",
      "plamir",
      "epoxy",
      "keramik",
      "granit",
      "gypsum",
      "sealant",
    ],
  },
  {
    category: "Sipil & Infrastruktur",
    type: "MATERIAL",
    keywords: [
      "paving",
      "kanstin",
      "geotextile",
      "box culvert",
      "u-ditch",
      "aspal",
    ],
  },
  {
    category: "APD & K3",
    type: "MATERIAL",
    keywords: [
      "helm",
      "safety",
      "sepatu",
      "rompi",
      "apar",
      "harness",
      "sarung tangan",
      "rambu",
      "apd",
    ],
  },
  {
    category: "Tools & Consumables",
    type: "MATERIAL",
    keywords: [
      "gerinda",
      "mata bor",
      "obeng",
      "tang",
      "kunci pas",
      "amplas",
      "elektroda las",
      "kawat las",
      "cutting wheel",
    ],
  },
  {
    category: "Sewa Alat & Kendaraan",
    type: "ALAT",
    keywords: [
      "excavator",
      "crane",
      "dump truck",
      "sewa alat",
      "rental alat",
      "scaffolding",
      "stamper",
      "vibro",
    ],
  },
  {
    category: "Alat & Equipment",
    type: "ALAT",
    keywords: [
      "genset",
      "mesin las",
      "kompresor",
      "mesin potong",
      "alat ukur",
      "theodolite",
      "total station",
    ],
  },
  {
    category: "Jasa Profesional",
    type: "JASA",
    keywords: [
      "konsultan",
      "desain",
      "perencanaan",
      "supervisi",
      "audit",
      "sertifikasi",
      "pengujian",
      "inspeksi",
    ],
  },
  {
    category: "Jasa & Subkontraktor",
    type: "SUBKON",
    keywords: [
      "subkon",
      "mandor",
      "upah",
      "borongan",
      "instalasi",
      "fabrikasi",
      "pekerjaan struktur",
      "pekerjaan sipil",
    ],
  },
  {
    category: "Umum & Operasional",
    type: "MATERIAL",
    keywords: [
      "atk",
      "kertas",
      "tinta",
      "kebersihan",
      "sapu",
      "kantor",
      "air mineral",
    ],
  },
];

export function recommendItemClassification(namaItem: string, spesifikasi = "") {
  const hay = `${namaItem} ${spesifikasi}`.toLowerCase();

  // Prioritas: kata "sewa" / "rental" → Sewa Alat & Kendaraan
  if (/\b(sewa|rental)\b/.test(hay)) {
    return {
      jenisItem: "ALAT" as ItemType,
      kategori: "Sewa Alat & Kendaraan" as ItemCategory,
      coaMapping: CATEGORY_COA_RECOMMENDATION["Sewa Alat & Kendaraan"],
    };
  }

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
    kategori: "Umum & Operasional" as ItemCategory,
    coaMapping: CATEGORY_COA_RECOMMENDATION["Umum & Operasional"],
  };
}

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

export function calculateEffectivePpnPrice(
  inputPrice: number | null,
  mode: PriceTaxMode,
  ppnRate = EFFECTIVE_PPN_RATE
) {
  if (inputPrice === null || !Number.isFinite(inputPrice) || inputPrice < 0) {
    return {
      hargaDasar: null,
      ppn: null,
      totalIncludePpn: null,
    };
  }

  if (mode === "INCLUDE_PPN") {
    const totalIncludePpn = Math.round(inputPrice);
    const hargaDasar = Math.round(totalIncludePpn / (1 + ppnRate));
    const ppn = totalIncludePpn - hargaDasar;
    return { hargaDasar, ppn, totalIncludePpn };
  }

  const hargaDasar = Math.round(inputPrice);
  const ppn = Math.round(hargaDasar * ppnRate);
  const totalIncludePpn = hargaDasar + ppn;
  return { hargaDasar, ppn, totalIncludePpn };
}
