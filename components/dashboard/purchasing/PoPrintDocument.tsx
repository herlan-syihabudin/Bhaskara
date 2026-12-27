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
  mrRef: string;
  statusPo: string;
  revisionNo?: number;
  vendorName: string;
  vendorId: string;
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

  return (
    <div className="mx-auto hidden w-full max-w-[210mm] bg-white p-8 text-slate-900 print:fixed print:inset-0 print:z-[9999] print:block print:max-w-none print:overflow-visible print:p-6">
      {/* Header Corporate */}
      <div className="flex items-start justify-between gap-4 border-b-2 border-slate-900 pb-4">
        <div className="flex items-start gap-3">
          <img
            src={logoUrl}
            alt="Logo PT. Bhaskara Buana Mulya"
            className="h-12 w-auto shrink-0 object-contain"
          />
          <div className="space-y-0.5">
            <p className="text-lg font-extrabold tracking-tight text-slate-900">
              PT. BHASKARA BUANA MULYA
            </p>
            <p className="text-[11px] font-medium text-slate-700">
              General Contractor, Mechanical, Electrical and Engineering
            </p>
            <p className="text-[10.5px] text-slate-600">
              Jl. Raya Kedaung RT.002 RW.004, Kel. Cimuning, Kec. Mustika Jaya, Kota Bekasi
            </p>
            <p className="text-[10.5px] text-slate-600">
              Telp: 021-38716066 · Website: www.bhaskara-buana.com
            </p>
            <p className="text-[10.5px] text-slate-600">
              Email: adm.buanamulya@gmail.com / sales@bhaskarabuana.com
            </p>
          </div>
        </div>

        <div className="shrink-0 text-right">
          <h1 className="text-xl font-bold tracking-wide text-slate-900">
            PURCHASE ORDER
          </h1>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Procurement &amp; Supply Chain · Dokumen Resmi
          </p>
          <p className="mt-1 font-mono text-xs font-semibold text-slate-700">
            {props.noPo}
          </p>
          <p className="text-[11px] text-slate-500">
            Status: {props.statusPo}
            {props.revisionNo ? ` · Rev #${props.revisionNo}` : ""}
          </p>
        </div>
      </div>

      {/* Metadata Vendor & Pengiriman */}
      <div className="mt-4 grid grid-cols-2 gap-4 text-xs">
        <div className="rounded border border-slate-300 p-3">
          <p className="text-[10px] font-bold uppercase text-slate-500">
            Kepada Supplier / Vendor
          </p>
          <p className="mt-1 font-semibold text-slate-900">{props.vendorName}</p>
          <p className="text-[11px] text-slate-600">Kode: {props.vendorId}</p>
          <p className="mt-2 text-[11px] text-slate-600">
            Alamat Kirim: {props.deliveryAddress || "Sesuai Instruksi Proyek"}
          </p>
        </div>
        <div className="space-y-1 rounded border border-slate-300 p-3">
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Tanggal PO</span>
            <span className="font-medium">: {props.tanggalPo}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Proyek</span>
            <span className="font-medium">: {props.projectId}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Referensi MR</span>
            <span className="font-mono">: {props.mrRef || "—"}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Payment Terms</span>
            <span className="font-medium">: {props.paymentTerms || "—"}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Quotation No</span>
            <span className="font-medium">: {props.quotationNo || "—"}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Est. Kirim</span>
            <span className="font-medium">: {props.estDelivery || "—"}</span>
          </div>
        </div>
      </div>

      {/* Tabel Multi-Item */}
      <table className="mt-5 w-full table-fixed border-collapse text-[10.5px]">
        <colgroup>
          <col className="w-8" />
          <col className="w-28" />
          <col />
          <col className="w-14" />
          <col className="w-12" />
          <col className="w-24" />
          <col className="w-20" />
          <col className="w-24" />
        </colgroup>
        <thead>
          <tr className="bg-slate-900 text-white">
            <th className="border border-slate-900 px-2 py-1.5 text-center">No</th>
            <th className="border border-slate-900 px-2 py-1.5 text-left">MR Ref</th>
            <th className="border border-slate-900 px-2 py-1.5 text-left">
              Uraian Barang / Spesifikasi
            </th>
            <th className="border border-slate-900 px-2 py-1.5 text-right">Qty</th>
            <th className="border border-slate-900 px-2 py-1.5 text-center">Sat</th>
            <th className="border border-slate-900 px-2 py-1.5 text-right">Harga Satuan</th>
            <th className="border border-slate-900 px-2 py-1.5 text-right">Diskon</th>
            <th className="border border-slate-900 px-2 py-1.5 text-right">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {props.items.map((it, idx) => {
            const gross = (it.qty_po || 0) * (it.harga_satuan || 0);
            const disc = it.diskon_rp || 0;
            const sub = Math.max(0, gross - disc);
            return (
              <tr key={idx} className="break-inside-avoid">
                <td className="border border-slate-300 px-2 py-1.5 text-center">
                  {it.line_no ?? idx + 1}
                </td>
                <td className="whitespace-nowrap border border-slate-300 px-2 py-1.5 font-mono text-[10px]">
                  {it.mr_id || "—"}
                </td>
                <td className="border border-slate-300 px-2 py-1.5">
                  <div className="font-medium">{it.nama_item}</div>
                  {it.spesifikasi && (
                    <div className="text-[10px] text-slate-500">{it.spesifikasi}</div>
                  )}
                </td>
                <td className="border border-slate-300 px-2 py-1.5 text-right tabular-nums">
                  {it.qty_po}
                </td>
                <td className="border border-slate-300 px-2 py-1.5 text-center">
                  {it.satuan || "UNIT"}
                </td>
                <td className="border border-slate-300 px-2 py-1.5 text-right tabular-nums">
                  {props.fmtRupiah(it.harga_satuan)}
                </td>
                <td className="border border-slate-300 px-2 py-1.5 text-right tabular-nums">
                  {props.fmtRupiah(disc)}
                </td>
                <td className="border border-slate-300 px-2 py-1.5 text-right font-medium tabular-nums">
                  {props.fmtRupiah(sub)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Ringkasan Nilai */}
      <div className="mt-4 flex justify-end break-inside-avoid">
        <div className="w-72 space-y-1 text-xs">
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
          <div className="flex justify-between border-t border-slate-900 pt-1.5 text-sm font-bold">
            <span>Grand Total</span>
            <span className="tabular-nums">{props.fmtRupiah(props.grandTotal)}</span>
          </div>
        </div>
      </div>

      {/* Blok Tanda Tangan */}
      <div className="mt-10 grid grid-cols-3 gap-6 text-center text-xs break-inside-avoid">
        <div>
          <p className="text-slate-500">Disiapkan Oleh,</p>
          <div className="mt-14 border-t border-slate-400 pt-1 font-medium">
            {props.preparedBy || "Purchasing"}
          </div>
        </div>
        <div>
          <p className="text-slate-500">Disetujui Oleh,</p>
          <div className="mt-14 border-t border-slate-400 pt-1 font-medium">
            Management / Approval
          </div>
        </div>
        <div>
          <p className="text-slate-500">Konfirmasi Supplier,</p>
          <div className="mt-14 border-t border-slate-400 pt-1 font-medium">
            {props.vendorName}
          </div>
        </div>
      </div>
    </div>
  );
}
