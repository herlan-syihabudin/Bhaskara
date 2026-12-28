
import { google } from "googleapis";
import { createPrivateKey } from "node:crypto";

function getPrivateKey(): string {
  const raw = process.env.GS_PRIVATE_KEY;

  if (!raw) {
    throw new Error("GS_PRIVATE_KEY belum diatur.");
  }

  let privateKey = raw.trim();

  // Hilangkan tanda kutip pembungkus jika ada
  if (
    (privateKey.startsWith('"') && privateKey.endsWith('"')) ||
    (privateKey.startsWith("'") && privateKey.endsWith("'"))
  ) {
    privateKey = privateKey.slice(1, -1);
  }

  // Normalisasi newline dari environment variable Vercel
  privateKey = privateKey
    .replace(/\\n/g, "\n")
    .replace(/\r\n/g, "\n")
    .trim();

  if (
    !privateKey.includes("-----BEGIN PRIVATE KEY-----") &&
    !privateKey.includes("-----BEGIN RSA PRIVATE KEY-----")
  ) {
    throw new Error(
      "GS_PRIVATE_KEY tidak memiliki format PEM yang valid. Periksa Environment Variables Vercel."
    );
  }

  try {
    // Validasi dan normalisasi format PEM menggunakan Node Crypto
    const keyObject = createPrivateKey({
      key: privateKey,
      format: "pem",
    });

    // Ekspor kembali dalam format PKCS8
    const normalizedKey = keyObject.export({
      format: "pem",
      type: "pkcs8",
    });

    return normalizedKey.toString();
  } catch {
    throw new Error(
      "GS_PRIVATE_KEY gagal dibaca oleh Node Crypto. Periksa kembali isi private key Google Service Account di Vercel."
    );
  }
}

let _sheets: ReturnType<typeof google.sheets> | null = null;

export function getSheets() {
  if (_sheets) return _sheets;

  const clientEmail = process.env.GS_CLIENT_EMAIL;

  if (!clientEmail) {
    throw new Error("GS_CLIENT_EMAIL belum diatur.");
  }

  const privateKey = getPrivateKey();

  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: clientEmail,
      private_key: privateKey,
    },
    scopes: [
      "https://www.googleapis.com/auth/spreadsheets",
    ],
  });

  _sheets = google.sheets({
    version: "v4",
    auth,
  });

  return _sheets;
}

export const SHEET_ID = process.env.GS_SHEET_ID ?? "";

export function quoteSheetName(tabName: string): string {
  const cleaned = tabName.trim().replace(/^'+|'+$/g, "");
  return `'${cleaned.replace(/'/g, "''")}'`;
}

export function quoteSheetRange(tabName: string, a1Range: string): string {
  return `${quoteSheetName(tabName)}!${a1Range.trim()}`;
}

