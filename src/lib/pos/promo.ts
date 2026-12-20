// Engine promo/voucher/poin — dipakai identik di kasir (offline) dan server (validasi ulang).
import type { Promo } from "@/lib/data/types";
import { POINT_VALUE, pct } from "./cart";

export type PromoLine = { variant_id: string; qty: number; line_total: number };
export type PromoResult = { amount: number; promoId: string | null; label: string | null; error: string | null };

const TZ = "Asia/Jakarta";
/** Jam & hari dihitung di zona WIB dari waktu order dibuat, agar hasil kasir = hasil server. */
export function wibClock(iso: string) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", hourCycle: "h23", weekday: "short" }).formatToParts(new Date(iso));
  const hour = Number(parts.find((p) => p.type === "hour")!.value);
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.find((p) => p.type === "weekday")!.value);
  return { hour, day };
}

function available(p: Promo, at: string) {
  if (!p.is_active) return false;
  if (p.starts_at && at < p.starts_at) return false;
  if (p.ends_at && at > p.ends_at) return false;
  const q = p.rules.quota;
  return !(q && p.used_count >= q);
}

function value(p: Promo, base: number) {
  const r = p.rules;
  return Math.min(r.bps ? pct(base, r.bps) : r.amount ?? 0, base);
}

/** Pilih satu promo terbaik (tidak ditumpuk). Voucher hanya berlaku bila kodenya dimasukkan. */
export function evaluatePromos(promos: Promo[], lines: PromoLine[], subtotal: number, code: string | null | undefined, at: string): PromoResult {
  const { hour, day } = wibClock(at);
  const wanted = code?.trim().toUpperCase() || null;
  let best: PromoResult = { amount: 0, promoId: null, label: null, error: null };
  let codeOk = !wanted;
  let codeError = "Kode voucher tidak ditemukan.";

  for (const p of promos) {
    if (p.code && p.code !== wanted) continue;
    if (!available(p, at)) {
      if (p.code) codeError = "Voucher sudah tidak berlaku atau kuota habis.";
      continue;
    }
    const r = p.rules;
    if (r.min_subtotal && subtotal < r.min_subtotal) {
      if (p.code) codeError = `Voucher berlaku untuk belanja minimal Rp ${r.min_subtotal.toLocaleString("id-ID")}.`;
      continue;
    }
    let amount = 0;
    if (p.type === "happy_hour") {
      const inHour = hour >= (r.start_hour ?? 0) && hour < (r.end_hour ?? 24);
      const inDay = !r.days?.length || r.days.includes(day);
      if (inHour && inDay) amount = value(p, subtotal);
    } else if (p.type === "bundle") {
      const ids = r.variant_ids ?? [];
      if (ids.length && ids.every((id) => lines.some((l) => l.variant_id === id))) {
        const base = lines.filter((l) => ids.includes(l.variant_id)).reduce((t, l) => t + l.line_total, 0);
        amount = value(p, base);
      }
    } else {
      amount = value(p, subtotal);
    }
    if (p.code) codeOk = true;
    if (amount > best.amount) best = { amount, promoId: p.id, label: p.name, error: null };
  }
  return { ...best, error: codeOk ? null : codeError };
}

/** Potongan tukar poin, dibatasi saldo poin dan sisa tagihan. */
export function pointsDiscount(requested: number, available: number, remaining: number) {
  const pts = Math.max(0, Math.min(requested, available, Math.floor(Math.max(remaining, 0) / POINT_VALUE)));
  return { points: pts, amount: pts * POINT_VALUE };
}

export type ExtraInput = {
  promos: Promo[];
  lines: PromoLine[];
  net: number; // subtotal setelah diskon baris & diskon manual
  code: string | null | undefined;
  pointsRequested: number;
  pointsAvailable: number;
  at: string;
};
/** Total potongan promo + poin. Satu fungsi untuk kasir dan server agar total selalu sama. */
export function extraDiscount(x: ExtraInput) {
  const promo = evaluatePromos(x.promos, x.lines, x.net, x.code, x.at);
  const pts = pointsDiscount(x.pointsRequested, x.pointsAvailable, x.net - promo.amount);
  return { amount: promo.amount + pts.amount, promoId: promo.promoId, label: promo.label, error: promo.error, points: pts.points, pointsAmount: pts.amount };
}
