import { z } from "zod";

/** Jeda minimal sebelum kode boleh dikirim ulang (sama dengan batas Supabase per email). */
export const RESEND_COOLDOWN_S = 60;

/** Kode OTP dari email: 6 digit; spasi yang ikut tersalin dibuang. */
export const otpCode = z.string().transform((s) => s.replace(/\s/g, "")).pipe(z.string().regex(/^\d{6}$/, "Kode harus 6 digit angka"));

export const emailField = z.string().trim().toLowerCase().email("Format email tidak valid");

/** Batas waktu tombol Kirim Ulang Kode, dihitung saat kode terkirim (dipanggil dari event handler). */
export const cooldownUntil = () => Date.now() + RESEND_COOLDOWN_S * 1000;

export function secondsLeft(until: number, now: number) {
  return Math.max(0, Math.ceil((until - now) / 1000));
}
