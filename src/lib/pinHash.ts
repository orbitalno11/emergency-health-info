import crypto from "node:crypto";

/**
 * Hash PIN ด้วย SHA-256 และ salt
 * ใช้สำหรับเก็บ PIN hash ใน environment variable
 */
export function hashPin(pin: string, salt?: string): string {
  const actualSalt = salt || crypto.randomBytes(16).toString("hex");
  const hash = crypto
    .pbkdf2Sync(pin, actualSalt, 10000, 64, "sha256")
    .toString("hex");
  return `${actualSalt}:${hash}`;
}

/**
 * ตรวจสอบว่า PIN ที่ผู้ใช้กรอกมาถูกต้องหรือไม่
 * โดยเทียบกับ hash ที่เก็บไว้
 */
export function verifyPin(pin: string, storedHash: string): boolean {
  try {
    const [salt, hash] = storedHash.split(":");
    if (!salt || !hash) {
      return false;
    }
    const computedHash = crypto
      .pbkdf2Sync(pin, salt, 10000, 64, "sha256")
      .toString("hex");
    return crypto.timingSafeEqual(
      Buffer.from(hash, "hex"),
      Buffer.from(computedHash, "hex"),
    );
  } catch {
    return false;
  }
}

/**
 * ดึง PIN hash จาก environment variable
 */
export function getPinHashFromEnv(): string | null {
  const hash = process.env.EMERGENCY_HEALTH_PIN_HASH;
  if (!hash || hash.length === 0) {
    return null;
  }
  return hash;
}

/**
 * Helper function สำหรับสร้าง PIN hash จาก plain text PIN
 * ใช้ครั้งเดียวตอน setup เพื่อสร้าง hash แล้วเก็บใน .env
 * 
 * ตัวอย่างการใช้งาน:
 * ```ts
 * const hash = hashPin("1234");
 * console.log("เก็บค่านี้ใน EMERGENCY_HEALTH_PIN_HASH:", hash);
 * ```
 */
export function generatePinHash(plainPin: string): string {
  return hashPin(plainPin);
}

