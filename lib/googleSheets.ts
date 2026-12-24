import { google } from "googleapis";

function getPrivateKey(): string {
  const raw = process.env.GS_PRIVATE_KEY;
  if (!raw) {
    throw new Error("GS_PRIVATE_KEY belum diatur.");
  }
  return raw
    .replace(/^["']|["']$/g, "")
    .replace(/\\n/g, "\n")
    .trim();
}

const clientEmail = process.env.GS_CLIENT_EMAIL;
if (!clientEmail) {
  throw new Error("GS_CLIENT_EMAIL belum diatur.");
}

const auth = new google.auth.GoogleAuth({
  credentials: {
    client_email: clientEmail,
    private_key: getPrivateKey(),
  },
  scopes: ["https://www.googleapis.com/auth/spreadsheets"],
});

export const sheets = google.sheets({ version: "v4", auth });

export const SHEET_ID = process.env.GS_SHEET_ID!;
