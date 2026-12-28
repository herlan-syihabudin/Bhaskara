interface AttemptRecord {
  count: number;
  firstAttemptAt: number;
  blockedUntil: number;
}

const WINDOW_MS = 15 * 60 * 1000; // 15 menit
const MAX_ATTEMPTS = 5;
const BLOCK_MS = 15 * 60 * 1000; // 15 menit lockout

const store = new Map<string, AttemptRecord>();

export function buildLoginKey(ip: string, email: string): string {
  return `${(ip || "unknown").trim().toLowerCase()}::${(email || "").trim().toLowerCase()}`;
}

export function checkLoginRateLimit(key: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const rec = store.get(key);
  if (!rec) return { allowed: true, retryAfterSec: 0 };

  if (rec.blockedUntil > now) {
    return { allowed: false, retryAfterSec: Math.ceil((rec.blockedUntil - now) / 1000) };
  }

  if (now - rec.firstAttemptAt > WINDOW_MS) {
    store.delete(key);
    return { allowed: true, retryAfterSec: 0 };
  }

  return { allowed: true, retryAfterSec: 0 };
}

export function recordLoginFailure(key: string): void {
  const now = Date.now();
  const rec = store.get(key);
  if (!rec || now - rec.firstAttemptAt > WINDOW_MS) {
    store.set(key, { count: 1, firstAttemptAt: now, blockedUntil: 0 });
    return;
  }
  rec.count += 1;
  if (rec.count >= MAX_ATTEMPTS) {
    rec.blockedUntil = now + BLOCK_MS;
  }
  store.set(key, rec);
}

export function clearLoginFailures(key: string): void {
  store.delete(key);
}
