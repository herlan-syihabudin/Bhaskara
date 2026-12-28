export function sanitizeNextPath(
  nextPath: unknown,
  fallback = "/dashboard/purchasing"
): string {
  if (typeof nextPath !== "string") return fallback;
  const trimmed = nextPath.trim();
  if (!trimmed) return fallback;

  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    /[\r\n\t]/.test(trimmed)
  ) {
    return fallback;
  }

  try {
    const parsed = new URL(trimmed, "http://localhost");
    if (parsed.origin !== "http://localhost") return fallback;
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}
