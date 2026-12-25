import { headers } from "next/headers";
import PurchasingCommandCenter, {
  type PurchasingOverviewPayload,
} from "@/components/dashboard/purchasing/PurchasingCommandCenter";

export const dynamic = "force-dynamic";

async function getInitialOverview(): Promise<{
  data: PurchasingOverviewPayload | null;
  error: string | null;
}> {
  try {
    const h = await headers();
    const host = h.get("host");
    if (!host) {
      return { data: null, error: "Host header tidak ditemukan." };
    }

    const forwardedProto = h.get("x-forwarded-proto")?.split(",")[0]?.trim();
    const protocol =
      forwardedProto ||
      (process.env.NODE_ENV === "development" ? "http" : "https");
    const cookie = h.get("cookie") ?? "";

    const res = await fetch(`${protocol}://${host}/api/purchasing/overview`, {
      cache: "no-store",
      headers: cookie ? { cookie } : undefined,
    });

    if (!res.ok) {
      return {
        data: null,
        error: `Gagal memuat /api/purchasing/overview (HTTP ${res.status}).`,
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
