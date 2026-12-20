import { scryptSync, timingSafeEqual } from "node:crypto";

// Salt = business_id: PIN unik per bisnis, hash tidak bisa dipakai ulang lintas bisnis.
export function hashPin(pin: string, businessId: string): string {
  return scryptSync(pin, `trace:${businessId}`, 32).toString("hex");
}

export function verifyPin(pin: string, businessId: string, hash: string | null): boolean {
  if (!hash) return false;
  const a = Buffer.from(hashPin(pin, businessId), "hex");
  const b = Buffer.from(hash, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}
