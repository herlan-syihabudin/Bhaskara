"use client";

type PoPrintItem = {
  line_no?: number;
  mr_id?: string;
  kode_item?: string;
  nama_item: string;
  spesifikasi?: string;
  satuan?: string;
  qty_po: number;
  harga_satuan: number;
  diskon_rp?: number;
};

type PoPrintProps = {
  noPo: string;
  tanggalPo: string;
  projectId: string;
  projectName?: string;
  mrRef: string;
  statusPo: string;
  revisionNo?: number;
  vendorName: string;
  vendorId: string;
  vendorAddress?: string;
  paymentTerms?: string;
  quotationNo?: string;
  deliveryAddress?: string;
  estDelivery?: string;
  preparedBy?: string;
  logoSrc?: string;
  npwp?: string;
  items: PoPrintItem[];
  diskon: number;
  dpp: number;
  ppn: number;
  ongkir: number;
  grandTotal: number;
  fmtRupiah: (n: number) => string;
};

function formatNpwp(raw?: string): string {
  const digits = (raw || "0752651059413000").replace(/\D/g, "");

  if (digits.length !== 16) {
    return raw || "07.526.510.5-941.3000";
  }

  return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}.${digits.slice(8, 9)}-${digits.slice(9, 12)}.${digits.slice(12)}`;
}

function terbilangId(n: number): string {
  const num = Math.round(Number.isFinite(n) ? n : 0);

  if (num === 0) return "nol";
  if (num < 0) return `minus ${terbilangId(Math.abs(num))}`;

  const units = [
    "",
    "satu",
    "dua",
    "tiga",
    "empat",
    "lima",
    "enam",
    "tujuh",
    "delapan",
    "sembilan",
    "sepuluh",
    "sebelas",
  ];

  const chunk = (x: number): string => {
    if (x < 12) return units[x];

    if (x < 20) {
      return `${units[x - 10]} belas`;
    }

    if (x < 100) {
      const div = Math.floor(x / 10);
      const rem = x % 10;
      return `${units[div]} puluh${rem ? ` ${chunk(rem)}` : ""}`;
    }

    if (x < 200) {
      const rem = x % 100;
      return `seratus${rem ? ` ${chunk(rem)}` : ""}`;
    }

    if (x < 1000) {
      const div = Math.floor(x / 100);
      const rem = x % 100;
      return `${units[div]} ratus${rem ? ` ${chunk(rem)}` : ""}`;
    }

    if (x < 2000) {
      const rem = x % 1000;
      return `seribu${rem ? ` ${chunk(rem)}` : ""}`;
    }

    if (x < 1_000_000) {
      const div = Math.floor(x / 1000);
      const rem = x % 1000;
      return `${chunk(div)} ribu${rem ? ` ${chunk(rem)}` : ""}`;
    }

    if (x < 1_000_000_000) {
      const div = Math.floor(x / 1_000_000);
      const rem = x % 1_000_000;
      return `${chunk(div)} juta${rem ? ` ${chunk(rem)}` : ""}`;
    }

    if (x < 1_000_000_000_000) {
      const div = Math.floor(x / 1_000_000_000);
      const rem = x % 1_000_000_000;
      return `${chunk(div)} miliar${rem ? ` ${chunk(rem)}` : ""}`;
    }

    const div = Math.floor(x / 1_000_000_000_000);
    const rem = x % 1_000_000_000_000;
    return `${chunk(div)} triliun${rem ? ` ${chunk(rem)}` : ""}`;
  };

  return chunk(num).replace(/\s+/g, " ").trim();
}

const PO_NOTES = [
  "The PO number must appear on all packages, shipping papers, delivery notes, invoices and correspondences.",
  "Submittal of invoices must be attached with Original Signed Purchase Order with all consignments and delivery notes.",
  "Please sign and return the executed Purchase Order to PT. Bhaskara Buana Mulya.",
  "Dalam setiap pengiriman barang wajib memperhatikan spesifikasi K3 (Kesehatan dan Keselamatan Kerja) serta penanganan yang sesuai.",
  "Untuk pengiriman bahan kimia berbahaya dan beracun (B3) harus melampirkan Lembar Data Keselamatan (Safety Data Sheet / SDS).",
  "Lembar warna putih (Vendor), warna merah (Procurement), warna kuning (Finance), warna hijau (Proyek).",
  "Harga & qty mengikat; perubahan item, jadwal kirim, atau biaya tambahan wajib persetujuan tertulis sebelum pengiriman.",
  "Barang harus sesuai spesifikasi, bebas cacat, & disertai sertifikat mutu/uji bila diminta; barang reject ditarik atas biaya Vendor.",
  "Invoice wajib melampirkan Faktur Pajak (jika PKP), Surat Jalan bertanda tangan penerima proyek, dan BAST sesuai termin.",
  "PO tidak boleh dialihkan atau disubkontrakkan sebagian/seluruhnya tanpa persetujuan tertulis dari PT. Bhaskara Buana Mulya.",
  "Keterlambatan di luar estimasi tanpa force majeure yang disetujui dapat dikenakan evaluasi kinerja dan/atau penalti kontrak.",
];

export function PoPrintDocument(props: PoPrintProps) {
  const logoUrl = props.logoSrc || "/logo-bbm.png";
  const npwpDisplay = formatNpwp(props.npwp);

  const projectLabel = props.projectName?.trim()
    ? `${props.projectId} — ${props.projectName.trim()}`
    : props.projectId;

  const terbilangText = `${terbilangId(props.grandTotal).replace(/^./, (c) =>
    c.toUpperCase()
  )} Rupiah`;

  const metadata = [
    ["Tanggal PO", props.tanggalPo, "font-medium"],
    ["Proyek", projectLabel, "font-medium"],
    ["Referensi MR", props.mrRef || "—", "font-mono"],
    ["Payment Terms", props.paymentTerms || "—", "font-medium"],
    ["Quotation No", props.quotationNo || "—", "font-medium"],
    ["Est. Kirim", props.estDelivery || "—", "font-medium"],
  ];

  return (
    <div className="po-print-document mx-auto hidden w-full max-w-[210mm] bg-white p-4 text-slate-900 print:static print:block print:w-full print:max-w-none print:p-0">
      {/* HEADER CORPORATE */}
      <div className="grid grid-cols-[1fr_auto] items-start gap-3 border-b-2 border-slate-900 pb-2.5">
        <div className="grid grid-cols-[44px_1fr] items-start gap-2.5">
          <img
            src={logoUrl}
            alt="Logo PT. Bhaskara Buana Mulya"
            className="h-11 w-11 object-contain"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />

          <div className="min-w-0 leading-tight">
            <p className="text-sm font-extrabold tracking-tight text-slate-900">
              PT. BHASKARA BUANA MULYA
            </p>
            <p className="text-[9.5px] font-medium text-slate-700">
              General Contractor, Mechanical, Electrical and Engineering
            </p>
            <p className="text-[9px] text-slate-600">
              Jl. Raya Kedaung RT.002 RW.004, Kel. Cimuning, Kec. Mustika Jaya, Kota Bekasi
            </p>
            <p className="font-mono text-[9px] font-medium text-slate-700">
              NPWP: {npwpDisplay}
            </p>
          </div>
        </div>

        <div className="whitespace-nowrap text-right leading-tight">
          <h1 className="text-base font-bold tracking-wide text-slate-900">
            PURCHASE ORDER
          </h1>
          <p className="text-[8.5px] font-semibold uppercase tracking-wider text-slate-600">
            Procurement &amp; Supply Chain
          </p>
          <p className="mt-0.5 font-mono text-[11px] font-semibold text-slate-900">
            {props.noPo}
          </p>
          <p className="text-[9.5px] text-slate-600">
            Status: {props.statusPo}
            {props.revisionNo ? ` · Rev #${props.revisionNo}` : ""}
          </p>
        </div>
      </div>

      {/* VENDOR & INFORMASI PO */}
      <div className="mt-2.5 grid grid-cols-2 gap-2.5 text-[10px]">
        <div className="rounded border border-slate-900 p-2 leading-snug">
          <p className="text-[8.5px] font-bold uppercase text-slate-600">
            Kepada Supplier / Vendor
          </p>

          <p className="mt-0.5 font-semibold text-slate-900">
            {props.vendorName}
          </p>

          <p className="text-[9.5px] text-slate-700">
            Kode: {props.vendorId}
          </p>

          <p className="mt-0.5 text-[9.5px] text-slate-800">
            Alamat: {props.vendorAddress || "—"}
          </p>

          <p className="mt-0.5 text-[9.5px] text-slate-700">
            Alamat Kirim: {props.deliveryAddress || "Sesuai Instruksi Proyek"}
          </p>
        </div>

        <div className="space-y-0.5 rounded border border-slate-900 p-2 leading-snug">
          {metadata.map(([label, val, cls]) => (
            <div
              key={label}
              className="grid grid-cols-[88px_minmax(0,1fr)] gap-1.5"
            >
              <span className="text-slate-600">{label}</span>
              <span
                className={`min-w-0 whitespace-normal break-words text-right text-slate-900 ${cls}`}
              >
                : {val}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* TABEL ITEM */}
      <table className="mt-3 w-full table-fixed border-collapse border border-slate-900 text-[9.5px]">
        <colgroup>
          <col className="w-[26px]" />
          <col className="w-[106px]" />
          <col />
          <col className="w-[40px]" />
          <col className="w-[38px]" />
          <col className="w-[82px]" />
          <col className="w-[68px]" />
          <col className="w-[88px]" />
        </colgroup>

        <thead className="table-header-group">
          <tr className="bg-slate-100 text-slate-900">
            <th className="border border-slate-900 px-1 py-1.5 text-center font-bold">
              No
            </th>
            <th className="border border-slate-900 px-1.5 py-1.5 text-left font-bold">
              Kode Item
            </th>
            <th className="border border-slate-900 px-1.5 py-1.5 text-left font-bold">
              Uraian Barang / Spesifikasi
            </th>
            <th className="border border-slate-900 px-1 py-1.5 text-right font-bold">
              Qty
            </th>
            <th className="border border-slate-900 px-1 py-1.5 text-center font-bold">
              Sat
            </th>
            <th className="border border-slate-900 px-1.5 py-1.5 text-right font-bold">
              Harga
            </th>
            <th className="border border-slate-900 px-1.5 py-1.5 text-right font-bold">
              Diskon
            </th>
            <th className="border border-slate-900 px-1.5 py-1.5 text-right font-bold">
              Subtotal
            </th>
          </tr>
        </thead>

        <tbody>
          {props.items.map((it, idx) => {
            const gross = (it.qty_po || 0) * (it.harga_satuan || 0);
            const disc = it.diskon_rp || 0;
            const sub = Math.max(0, gross - disc);

            return (
              <tr key={idx} className="break-inside-avoid align-top">
                <td className="border border-slate-900 px-1 py-1.5 text-center">
                  {it.line_no ?? idx + 1}
                </td>

                <td className="whitespace-normal break-all border border-slate-900 px-1.5 py-1.5 font-mono text-[8.5px] leading-tight">
                  {it.kode_item || "—"}
                </td>

                <td className="whitespace-normal break-words border border-slate-900 px-1.5 py-1.5">
                  <div className="font-medium leading-tight text-slate-900">
                    {it.nama_item}
                  </div>

                  {it.spesifikasi && (
                    <div className="mt-0.5 text-[8.5px] leading-tight text-slate-600">
                      {it.spesifikasi}
                    </div>
                  )}
                </td>

                <td className="whitespace-nowrap border border-slate-900 px-1 py-1.5 text-right tabular-nums">
                  {it.qty_po}
                </td>

                <td className="whitespace-nowrap border border-slate-900 px-1 py-1.5 text-center">
                  {it.satuan || "UNIT"}
                </td>

                <td className="whitespace-nowrap border border-slate-900 px-1.5 py-1.5 text-right tabular-nums">
                  {props.fmtRupiah(it.harga_satuan)}
                </td>

                <td className="whitespace-nowrap border border-slate-900 px-1.5 py-1.5 text-right tabular-nums">
                  {props.fmtRupiah(disc)}
                </td>

                <td className="whitespace-nowrap border border-slate-900 px-1.5 py-1.5 text-right font-medium tabular-nums">
                  {props.fmtRupiah(sub)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* RINGKASAN NILAI */}
      <div className="mt-3 flex flex-col items-end gap-2 break-inside-avoid">
        <div className="w-64 space-y-0.5 text-[10px]">
          <div className="flex justify-between">
            <span className="text-slate-700">Diskon</span>
            <span className="tabular-nums">
              {props.fmtRupiah(props.diskon)}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-slate-700">DPP</span>
            <span className="tabular-nums">
              {props.fmtRupiah(props.dpp)}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-slate-700">PPN</span>
            <span className="tabular-nums">
              {props.fmtRupiah(props.ppn)}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-slate-700">Ongkir</span>
            <span className="tabular-nums">
              {props.fmtRupiah(props.ongkir)}
            </span>
          </div>

          <div className="flex justify-between border-t border-slate-900 pt-1 text-[11px] font-bold">
            <span>Grand Total</span>
            <span className="tabular-nums">
              {props.fmtRupiah(props.grandTotal)}
            </span>
          </div>
        </div>

        <div className="w-full rounded border border-slate-900 bg-slate-50 px-2.5 py-1.5 text-[9.5px]">
          <span className="font-semibold text-slate-800">Terbilang: </span>
          <span className="italic text-slate-900">{terbilangText}</span>
        </div>
      </div>

      {/* CATATAN & KETENTUAN */}
      <div className="mt-3 rounded border border-slate-900 px-2.5 py-1.5 text-[8px] leading-[1.3] text-slate-800 break-inside-avoid">
        <p className="mb-1 text-[8.5px] font-bold uppercase tracking-wide text-slate-900">
          Catatan &amp; Ketentuan (Notes)
        </p>

        <ul className="list-disc space-y-[2px] pl-3.5">
          {PO_NOTES.map((note, idx) => (
            <li key={idx}>{note}</li>
          ))}
        </ul>
      </div>

      {/* TANDA TANGAN */}
      <div className="mt-5 grid grid-cols-3 gap-6 text-center text-[10px] break-inside-avoid">
        <div>
          <p className="text-slate-700">Disiapkan Oleh,</p>
          <div className="mt-12 border-t border-slate-900 pt-1 font-medium text-slate-900">
            {props.preparedBy || "Purchasing"}
          </div>
        </div>

        <div>
          <p className="text-slate-700">Disetujui Oleh,</p>
          <div className="mt-12 border-t border-slate-900 pt-1 font-medium text-slate-900">
            Management / Approval
          </div>
        </div>

        <div>
          <p className="text-slate-700">Konfirmasi Supplier,</p>
          <div className="mt-12 border-t border-slate-900 pt-1 font-medium text-slate-900">
            {props.vendorName}
          </div>
        </div>
      </div>

      {/* FOOTER CORPORATE */}
      <div className="mt-4 border-t border-slate-900 pt-1.5 text-center text-[8.5px] text-slate-700">
        Telp: 021-38716066 · www.bhaskara-buana.com · adm.buanamulya@gmail.com / sales@bhaskarabuana.com
      </div>
    </div>
  );
}
