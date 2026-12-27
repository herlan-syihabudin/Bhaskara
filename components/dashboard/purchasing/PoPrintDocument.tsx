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
  items: PoPrintItem[];
  diskon: number;
  dpp: number;
  ppn: number;
  ongkir: number;
  grandTotal: number;
  fmtRupiah: (n: number) => string;
};

export function PoPrintDocument(props: PoPrintProps) {
  return (
    <div className="mx-auto hidden w-full max-w-[210mm] bg-white p-8 text-slate-900 print:block">
      {/* Header Corporate */}
      <div className="flex items-start justify-between border-b-2 border-slate-900 pb-4">
        <div>
          <p className="text-lg font-extrabold tracking-tight text-slate-900">
            PT BHASKARA BUANA MULYA
          </p>
          <p className="text-[11px] text-slate-600">
            Procurement &amp; Supply Chain Division · Dokumen Resmi Pembelian
          </p>
        </div>
        <div className="text-right">
          <h1 className="text-xl font-bold tracking-wide text-slate-900">
            PURCHASE ORDER
          </h1>
          <p className="font-mono text-xs font-semibold text-slate-700">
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
        <div className="rounded border border-slate-300 p-3 space-y-1">
          <div className="flex justify-between">
            <span className="text-slate-500">Tanggal PO</span>
            <span className="font-medium">{props.tanggalPo}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Proyek</span>
            <span className="font-medium">{props.projectId}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Referensi MR</span>
            <span className="font-mono">{props.mrRef || "—"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Payment Terms</span>
            <span className="font-medium">{props.paymentTerms || "—"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Quotation No</span>
            <span className="font-medium">{props.quotationNo || "—"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Est. Kirim</span>
            <span className="font-medium">{props.estDelivery || "—"}</span>
          </div>
        </div>
      </div>

      {/* Tabel Multi-Item */}
      <table className="mt-5 w-full border-collapse text-[11px]">
        <thead>
          <tr className="bg-slate-900 text-white">
            <th className="border border-slate-900 px-2 py-1.5 text-center">No</th>
            <th className="border border-slate-900 px-2 py-1.5 text-left">MR Ref</th>
            <th className="border border-slate-900 px-2 py-1.5 text-left">Uraian Barang / Spesifikasi</th>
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
              <tr key={idx}>
                <td className="border border-slate-300 px-2 py-1.5 text-center">
                  {it.line_no ?? idx + 1}
                </td>
                <td className="border border-slate-300 px-2 py-1.5 font-mono text-[10px]">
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
      <div className="mt-4 flex justify-end">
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
      <div className="mt-10 grid grid-cols-3 gap-6 text-center text-xs">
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
