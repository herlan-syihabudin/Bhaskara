export function buildSessionCookieOptions(
  maxAge = SESSION_TTL_SECONDS,
  isHttps = process.env.NODE_ENV === "production"
) {
  const envSecure = process.env.AUTH_COOKIE_SECURE?.trim().toLowerCase();
  const secure =
    envSecure === "true"
      ? true
      : envSecure === "false"
        ? false
        : isHttps;

  return {
    httpOnly: true,
    secure,
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}
