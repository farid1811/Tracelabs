import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";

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

// Token operator (kasir aktif hasil ganti PIN): ditandatangani dengan pin_hash yang hanya ada di server,
// jadi tidak bisa dipalsukan tanpa tahu PIN; otomatis batal bila PIN diganti.
const sign = (id: string, pinHash: string) => createHmac("sha256", pinHash).update(id).digest("hex");
export const operatorToken = (id: string, pinHash: string) => `${id}.${sign(id, pinHash)}`;
export function verifyOperatorToken(token: string, pinHash: string | null): boolean {
  const [id, sig] = token.split(".");
  if (!pinHash || !id || !sig) return false;
  const a = Buffer.from(sig, "hex");
  const b = Buffer.from(sign(id, pinHash), "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}
