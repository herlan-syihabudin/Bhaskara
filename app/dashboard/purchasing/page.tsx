import { headers } from "next/headers";
import PurchasingCommandCenter, {
  type PurchasingOverviewPayload,
} from "@/components/dashboard/purchasing/PurchasingCommandCenter";

export const dynamic = "force-dynamic";

function resolveProtocol(rawProto: string | null): "http" | "https" {
  const first = rawProto?.split(",")[0]?.trim().toLowerCase();
  if (first === "http" || first === "https") return first;
  return process.env.NODE_ENV === "development" ? "http" : "https";
}

async function getInitialOverview(): Promise<{
  data: PurchasingOverviewPayload | null;
  error: string | null;
}> {
  try {
    const h = await headers();
    const host = (h.get("x-forwarded-host") || h.get("host") || "")
      .split(",")[0]
      .trim();

    if (!host) {
      return { data: null, error: "Host header tidak ditemukan." };
    }

    const protocol = resolveProtocol(h.get("x-forwarded-proto"));
    const cookie = h.get("cookie") ?? "";

    const res = await fetch(`${protocol}://${host}/api/purchasing/overview`, {
      cache: "no-store",
      headers: cookie ? { cookie } : undefined,
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      let detail = "";
      try {
        const errBody = (await res.json()) as { error?: string };
        detail = errBody?.error ? ` — ${errBody.error}` : "";
      } catch {
        // abaikan jika body bukan JSON
      }
      return {
        data: null,
        error: `Gagal memuat /api/purchasing/overview (HTTP ${res.status})${detail}.`,
      };
    }

    const json = (await res.json()) as PurchasingOverviewPayload;
    return { data: json, error: null };
  } catch (err) {
    return {
      data: null,
      error:
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat memuat ringkasan procurement.",
    };
  }
}

export default async function PurchasingPage() {
  const { data, error } = await getInitialOverview();
  return <PurchasingCommandCenter initialData={data} initialError={error} />;
}
