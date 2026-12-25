import { exportToCsv } from "@/lib/export/csv";

export type MrExportRow = {
  mr_id: string;
  tanggal: string;
  project_id: string;
  project_name?: string;
  nama_item: string;
  qty: number;
  satuan: string;
  prioritas: string;
  status: string;
  requester: string;
  tgl_dibutuhkan: string;
  catatan: string;
};

export async function exportMrToExcel(
  rows: MrExportRow[],
  filenameBase = "MR_Bhaskara"
) {
  const res = exportToCsv({
    filename: filenameBase,
    rows,
    columns: [
      { header: "No. MR", value: (r) => r.mr_id },
      { header: "Tanggal", value: (r) => r.tanggal },
      { header: "Kode Proyek", value: (r) => r.project_id },
      { header: "Nama Proyek", value: (r) => r.project_name || "" },
      { header: "Nama Item", value: (r) => r.nama_item },
      { header: "Qty", value: (r) => r.qty },
      { header: "Satuan", value: (r) => r.satuan },
      { header: "Prioritas", value: (r) => r.prioritas },
      { header: "Status", value: (r) => r.status },
      { header: "Requester", value: (r) => r.requester },
      { header: "Tgl Dibutuhkan", value: (r) => r.tgl_dibutuhkan },
      { header: "Catatan", value: (r) => r.catatan },
    ],
  });

  return { format: "csv" as const, ...res };
}

export function printMrFormalReport(
  rows: MrExportRow[],
  subtitle = "Rekap Material Request"
) {
  if (typeof window === "undefined") return;
  const win = window.open("", "_blank", "width=1024,height=720");
  if (!win) return;

  const esc = (v: unknown) =>
    String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

  const totalQty = rows.reduce((s, r) => s + (Number(r.qty) || 0), 0);
  const bodyHtml = rows
    .map(
      (r, i) => `
      <tr>
        <td style="text-align:center">${i + 1}</td>
        <td style="font-family:monospace;font-weight:600">${esc(r.mr_id)}</td>
        <td>${esc(r.tanggal || "-")}</td>
        <td><strong>${esc(r.project_name || r.project_id || "-")}</strong><div style="font-size:10px;color:#64748b">${esc(r.project_id)}</div></td>
        <td>${esc(r.nama_item)}</td>
        <td style="text-align:right;font-variant-numeric:tabular-nums">${esc(r.qty)} ${esc(r.satuan)}</td>
        <td style="text-align:center">${esc(r.prioritas || "NORMAL")}</td>
        <td style="text-align:center"><strong>${esc(r.status)}</strong></td>
        <td>${esc(r.requester || "-")}</td>
      </tr>`
    )
    .join("");

  win.document.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Print MR - PT Bhaskara Buana Mulya</title>
  <style>
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 24px; font-size: 11px; }
    .hdr { display:flex; justify-content:space-between; align-items:flex-end; border-bottom:2px solid #0f172a; padding-bottom:10px; margin-bottom:14px; }
    .brand { font-size:10px; letter-spacing:2px; text-transform:uppercase; color:#4f46e5; font-weight:700; }
    h1 { margin:2px 0 0; font-size:18px; }
    table { width:100%; border-collapse:collapse; }
    th, td { border:1px solid #cbd5e1; padding:6px 8px; vertical-align:top; }
    th { background:#f1f5f9; font-size:10px; text-transform:uppercase; }
    tfoot td { background:#f8fafc; font-weight:700; }
    @media print { body { margin: 10mm; } }
  </style>
</head>
<body>
  <div class="hdr">
    <div>
      <div class="brand">Bhaskara OS · Supply Chain</div>
      <h1>PT Bhaskara Buana Mulya</h1>
      <div>${esc(subtitle)}</div>
    </div>
    <div style="text-align:right;color:#475569">
      <div>Total Baris: <strong>${rows.length}</strong></div>
      <div>Dicetak: ${esc(new Date().toLocaleString("id-ID"))}</div>
    </div>
  </div>
  <table>
    <thead>
      <tr>
        <th>#</th><th>No. MR</th><th>Tanggal</th><th>Proyek</th><th>Nama Item</th>
        <th>Qty</th><th>Prioritas</th><th>Status</th><th>Requester</th>
      </tr>
    </thead>
    <tbody>${bodyHtml || `<tr><td colspan="9" style="text-align:center;padding:16px">Tidak ada data</td></tr>`}</tbody>
    <tfoot>
      <tr>
        <td colspan="5">Total Kuantitas (akumulasi angka)</td>
        <td style="text-align:right">${totalQty.toLocaleString("id-ID")}</td>
        <td colspan="3"></td>
      </tr>
    </tfoot>
  </table>
  <script>window.onload = function(){ window.print(); };</script>
</body>
</html>`);
  win.document.close();
}
