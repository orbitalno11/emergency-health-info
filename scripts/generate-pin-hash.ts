#!/usr/bin/env tsx
/**
 * Script สำหรับสร้าง PIN hash จาก plain text PIN
 * 
 * วิธีใช้งาน:
 *   pnpm tsx scripts/generate-pin-hash.ts <your-pin>
 * 
 * หรือรันโดยตรง:
 *   node --loader tsx scripts/generate-pin-hash.ts <your-pin>
 * 
 * ตัวอย่าง:
 *   pnpm tsx scripts/generate-pin-hash.ts 1234
 * 
 * จากนั้นคัดลอก hash ที่ได้ไปใส่ใน .env.local:
 *   EMERGENCY_HEALTH_PIN_HASH=<hash-that-was-generated>
 */

import { hashPin } from "../src/lib/pinHash";

const pin = process.argv[2];

if (!pin) {
  console.error("❌ กรุณาระบุ PIN ที่ต้องการ hash");
  console.log("\nวิธีใช้งาน:");
  console.log("  pnpm tsx scripts/generate-pin-hash.ts <your-pin>");
  console.log("\nตัวอย่าง:");
  console.log("  pnpm tsx scripts/generate-pin-hash.ts 1234");
  process.exit(1);
}

const hash = hashPin(pin);

console.log("\n✅ สร้าง PIN hash สำเร็จ!\n");
console.log("คัดลอก hash ด้านล่างไปใส่ในไฟล์ .env.local:\n");
console.log(`EMERGENCY_HEALTH_PIN_HASH=${hash}\n`);
console.log("⚠️  หมายเหตุ: เก็บ PIN เดิมไว้เป็นความลับ และเก็บ hash นี้ใน environment variable เท่านั้น\n");

