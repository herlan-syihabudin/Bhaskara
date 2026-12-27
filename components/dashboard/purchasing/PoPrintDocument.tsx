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
  items: PoPrintItem[];
  diskon: number;
  dpp: number;
  ppn: number;
  ongkir: number;
  grandTotal: number;
  fmtRupiah: (n: number) => string;
};

export function PoPrintDocument(props: PoPrintProps) {
  const logoUrl = props.logoSrc || "/logo-bbm.png";
  const projectLabel = props.projectName
    ? `${props.projectId} — ${props.projectName}`
    : props.projectId;

  return (
    <div className="mx-auto hidden w-full max-w-[210mm] bg-white p-6 text-slate-900 print:static print:block print:w-full print:max-w-none print:p-0 print:pb-12">
      {/* Header Corporate (Logo + Identitas + Alamat Kantor Utama) */}
      <div className="grid grid-cols-[1fr_auto] items-start gap-4 border-b-2 border-slate-900 pb-3">
        <div className="grid grid-cols-[52px_1fr] items-start gap-3">
          <img
            src={logoUrl}
            alt="Logo PT. Bhaskara Buana Mulya"
            className="h-12 w-12 object-contain"
          />
          <div className="min-w-0 space-y-0.5">
            <p className="text-base font-extrabold tracking-tight text-slate-900">
              PT. BHASKARA BUANA MULYA
            </p>
            <p className="text-[10.5px] font-medium text-slate-700">
              General Contractor, Mechanical, Electrical and Engineering
            </p>
            <p className="text-[10px] text-slate-600">
              Jl. Raya Kedaung RT.002 RW.004, Kel. Cimuning, Kec. Mustika Jaya, Kota Bekasi
            </p>
          </div>
        </div>

        <div className="whitespace-nowrap text-right">
          <h1 className="text-lg font-bold tracking-wide text-slate-900">
            PURCHASE ORDER
          </h1>
          <p className="text-[9.5px] font-semibold uppercase tracking-wider text-slate-500">
            Procurement &amp; Supply Chain
          </p>
          <p className="mt-1 font-mono text-xs font-semibold text-slate-800">
            {props.noPo}
          </p>
          <p className="text-[10.5px] text-slate-500">
            Status: {props.statusPo}
            {props.revisionNo ? ` · Rev #${props.revisionNo}` : ""}
          </p>
        </div>
      </div>

      {/* Metadata Vendor & Pengiriman */}
      <div className="mt-3 grid grid-cols-2 gap-3 text-[11px]">
        <div className="rounded border border-slate-300 p-2.5">
          <p className="text-[9.5px] font-bold uppercase text-slate-500">
            Kepada Supplier / Vendor
          </p>
          <p className="mt-1 font-semibold text-slate-900">{props.vendorName}</p>
          <p className="text-[10.5px] text-slate-600">Kode: {props.vendorId}</p>
          <p className="mt-1 text-[10.5px] text-slate-700">
            Alamat: {props.vendorAddress || "—"}
          </p>
          <p className="mt-1.5 text-[10.5px] text-slate-600">
            Alamat Kirim: {props.deliveryAddress || "Sesuai Instruksi Proyek"}
          </p>
        </div>

        <div className="space-y-1 rounded border border-slate-300 p-2.5">
          {[
            ["Tanggal PO", props.tanggalPo, "font-medium"],
            ["Proyek", projectLabel, "font-medium"],
            ["Referensi MR", props.mrRef || "—", "font-mono"],
            ["Payment Terms", props.paymentTerms || "—", "font-medium"],
            ["Quotation No", props.quotationNo || "—", "font-medium"],
            ["Est. Kirim", props.estDelivery || "—", "font-medium"],
          ].map(([label, val, cls]) => (
            <div key={label} className="grid grid-cols-[96px_1fr] gap-2">
              <span className="text-slate-500">{label}</span>
              <span className={`truncate text-right ${cls}`}>: {val}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tabel Multi-Item */}
      <table className="mt-4 w-full table-fixed border-collapse text-[10px]">
        <colgroup>
          <col className="w-7" />
          <col className="w-[108px]" />
          <col />
          <col className="w-12" />
          <col className="w-11" />
          <col className="w-[86px]" />
          <col className="w-[72px]" />
          <col className="w-[92px]" />
        </colgroup>
        <thead>
          <tr className="bg-slate-900 text-white">
            <th className="border border-slate-900 px-1.5 py-1.5 text-center">No</th>
            <th className="border border-slate-900 px-1.5 py-1.5 text-left">MR Ref</th>
            <th className="border border-slate-900 px-1.5 py-1.5 text-left">
              Uraian Barang / Spesifikasi
            </th>
            <th className="border border-slate-900 px-1.5 py-1.5 text-right">Qty</th>
            <th className="border border-slate-900 px-1.5 py-1.5 text-center">Sat</th>
            <th className="border border-slate-900 px-1.5 py-1.5 text-right">Harga</th>
            <th className="border border-slate-900 px-1.5 py-1.5 text-right">Diskon</th>
            <th className="border border-slate-900 px-1.5 py-1.5 text-right">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {props.items.map((it, idx) => {
            const gross = (it.qty_po || 0) * (it.harga_satuan || 0);
            const disc = it.diskon_rp || 0;
            const sub = Math.max(0, gross - disc);
            return (
              <tr key={idx} className="break-inside-avoid">
                <td className="border border-slate-300 px-1.5 py-1.5 text-center">
                  {it.line_no ?? idx + 1}
                </td>
                <td className="whitespace-nowrap border border-slate-300 px-1.5 py-1.5 font-mono text-[9.5px]">
                  {it.mr_id || "—"}
                </td>
                <td className="border border-slate-300 px-1.5 py-1.5">
                  <div className="font-medium leading-tight">{it.nama_item}</div>
                  {it.spesifikasi && (
                    <div className="text-[9.5px] text-slate-500">{it.spesifikasi}</div>
                  )}
                </td>
                <td className="whitespace-nowrap border border-slate-300 px-1.5 py-1.5 text-right tabular-nums">
                  {it.qty_po}
                </td>
                <td className="whitespace-nowrap border border-slate-300 px-1.5 py-1.5 text-center">
                  {it.satuan || "UNIT"}
                </td>
                <td className="whitespace-nowrap border border-slate-300 px-1.5 py-1.5 text-right tabular-nums">
                  {props.fmtRupiah(it.harga_satuan)}
                </td>
                <td className="whitespace-nowrap border border-slate-300 px-1.5 py-1.5 text-right tabular-nums">
                  {props.fmtRupiah(disc)}
                </td>
                <td className="whitespace-nowrap border border-slate-300 px-1.5 py-1.5 text-right font-medium tabular-nums">
                  {props.fmtRupiah(sub)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Ringkasan Nilai */}
      <div className="mt-3 flex justify-end break-inside-avoid">
        <div className="w-64 space-y-1 text-[11px]">
          <div className="flex justify-between">
            <span className="text-slate-600">Diskon</span>
            <span className="tabular-nums">{props.fmtRupiah(props.diskon)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">DPP</span>
            <span className="tabular-nums">{props.fmtRupiah(props.dpp)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">PPN</span>
            <span className="tabular-nums">{props.fmtRupiah(props.ppn)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Ongkir</span>
            <span className="tabular-nums">{props.fmtRupiah(props.ongkir)}</span>
          </div>
          <div className="flex justify-between border-t border-slate-900 pt-1.5 text-xs font-bold">
            <span>Grand Total</span>
            <span className="tabular-nums">{props.fmtRupiah(props.grandTotal)}</span>
          </div>
        </div>
      </div>

      {/* Blok Tanda Tangan */}
      <div className="mt-8 grid grid-cols-3 gap-6 text-center text-[11px] break-inside-avoid">
        <div>
          <p className="text-slate-500">Disiapkan Oleh,</p>
          <div className="mt-12 border-t border-slate-400 pt-1 font-medium">
            {props.preparedBy || "Purchasing"}
          </div>
        </div>
        <div>
          <p className="text-slate-500">Disetujui Oleh,</p>
          <div className="mt-12 border-t border-slate-400 pt-1 font-medium">
            Management / Approval
          </div>
        </div>
        <div>
          <p className="text-slate-500">Konfirmasi Supplier,</p>
          <div className="mt-12 border-t border-slate-400 pt-1 font-medium">
            {props.vendorName}
          </div>
        </div>
      </div>

      {/* Footer Corporate (Kontak & Website) */}
      <div className="mt-8 border-t border-slate-300 pt-2 text-center text-[9.5px] text-slate-600 print:fixed print:inset-x-0 print:bottom-0 print:mt-0 print:bg-white print:px-6 print:py-2">
        Telp: 021-38716066 · www.bhaskara-buana.com · adm.buanamulya@gmail.com / sales@bhaskarabuana.com
      </div>
    </div>
  );
}
