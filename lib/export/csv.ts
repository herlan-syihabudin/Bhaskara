export type CsvColumn<T> = {
  header: string;
  value: (row: T) => string | number | boolean | null | undefined;
};

type ExportCsvOptions<T> = {
  filename: string;
  rows: T[];
  columns: CsvColumn<T>[];
  delimiter?: "," | ";";
  includeBom?: boolean;
};

function sanitizeFormulaInjection(raw: string): string {
  // Cegah formula injection saat dibuka di Excel/Sheets (=, +, -, @, tab, CR)
  return /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
}

function escapeCell(val: unknown, delimiter: "," | ";"): string {
  if (val == null) return "";
  const str = sanitizeFormulaInjection(String(val));
  const needsQuote =
    str.includes(delimiter) ||
    str.includes('"') ||
    str.includes("\n") ||
    str.includes("\r");
  if (!needsQuote) return str;
  return `"${str.replace(/"/g, '""')}"`;
}

export function exportToCsv<T>({
  filename,
  rows,
  columns,
  delimiter = ";", // default ';' agar langsung rapi di Excel locale Indonesia
  includeBom = true,
}: ExportCsvOptions<T>): { rowCount: number; filename: string } {
  const safeName = filename.toLowerCase().endsWith(".csv")
    ? filename
    : `${filename}.csv`;

  const headerLine = columns
    .map((c) => escapeCell(c.header, delimiter))
    .join(delimiter);

  const dataLines = rows.map((row) =>
    columns.map((c) => escapeCell(c.value(row), delimiter)).join(delimiter)
  );

  const content = [headerLine, ...dataLines].join("\r\n");
  const payload = includeBom ? `\uFEFF${content}` : content;

  const blob = new Blob([payload], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = safeName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => URL.revokeObjectURL(url), 1000);

  return { rowCount: rows.length, filename: safeName };
}
