import crypto from "crypto";

const SCRYPT_PREFIX = "scrypt";
const SALT_BYTES = 16; // 32 hex chars
const KEY_BYTES = 64; // 128 hex chars
const HEX_REGEX = /^[0-9a-f]+$/i;

export function hashPassword(plain: string): string {
  if (typeof plain !== "string" || plain.length < 8) {
    throw new Error("Password minimal 8 karakter.");
  }
  const salt = crypto.randomBytes(SALT_BYTES).toString("hex");
  const derived = crypto.scryptSync(plain, salt, KEY_BYTES).toString("hex");
  return `${SCRYPT_PREFIX}:${salt}:${derived}`;
}

/**
 * Format hash valid:
 * - Baru:  `scrypt:<32-char hex salt>:<128-char hex key>`
 * - Legacy: `<32-char hex salt>:<128-char hex key>`
 */
export function verifyPassword(plain: string, storedHash: string): boolean {
  if (typeof plain !== "string" || plain.length === 0) return false;
  if (typeof storedHash !== "string" || storedHash.length === 0) return false;

  try {
    const parts = storedHash.trim().split(":");
    let saltHex = "";
    let keyHex = "";

    if (parts.length === 3 && parts[0] === SCRYPT_PREFIX) {
      saltHex = parts[1];
      keyHex = parts[2];
    } else if (parts.length === 2) {
      saltHex = parts[0];
      keyHex = parts[1];
    } else {
      return false;
    }

    if (
      saltHex.length !== SALT_BYTES * 2 ||
      keyHex.length !== KEY_BYTES * 2 ||
      !HEX_REGEX.test(saltHex) ||
      !HEX_REGEX.test(keyHex)
    ) {
      return false;
    }

    const expectedKey = Buffer.from(keyHex, "hex");
    if (expectedKey.length !== KEY_BYTES) return false;

    const derivedKey = crypto.scryptSync(plain, saltHex, KEY_BYTES);
    if (derivedKey.length !== expectedKey.length) return false;

    return crypto.timingSafeEqual(expectedKey, derivedKey);
  } catch {
    return false;
  }
}
