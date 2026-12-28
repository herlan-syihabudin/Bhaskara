
export function safeRedirect(
  nextPath: string | null | undefined,
  fallback = "/dashboard"
): string {
  const trimmed = (nextPath ?? "").trim();

  if (!trimmed) return fallback;

  // Reject absolute URLs, protocol-relative URLs,
  // backslashes and control characters.
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    /[\u0000-\u001F\u007F]/.test(trimmed)
  ) {
    return fallback;
  }

  return trimmed;
}
