export function sanitizeNextPath(nextPath: unknown, fallback = "/dashboard/purchasing"): string {
  if (typeof nextPath !== "string") return fallback;
  const trimmed = nextPath.trim();
  if (!trimmed) return fallback;
  // Tolak absolute URL, protocol-relative URL (//evil.com), backslash, atau control chars
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\") ||
    /[
	]/.test(trimmed)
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
