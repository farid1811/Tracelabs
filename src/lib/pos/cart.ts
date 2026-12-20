// Engine kalkulasi POS — integer Rupiah, persen dalam basis poin. Lihat skill pos-calculations.
import type { PayMethod, SelectedModifier, WholesaleTier } from "@/lib/data/types";

export type Discount = { type: "percent" | "nominal"; value: number } | null | undefined;

export type CartLineInput = {
  base_price: number;
  tiers?: WholesaleTier[];
  modifiers?: SelectedModifier[];
  qty: number;
  discount?: Discount;
};

export type CartSettings = {
  serviceBps: number;
  taxBps: number;
  taxInclusive: boolean;
  roundingStep: number; // 0 = tanpa pembulatan
  roundingMode?: "nearest" | "down";
};

export const pct = (amount: number, bps: number) => Math.round((amount * bps) / 10000);

/** Harga grosir: tier dengan min_qty tertinggi yang terpenuhi, selain itu harga eceran. */
export function tierPrice(base: number, tiers: WholesaleTier[] = [], qty: number): number {
  let price = base;
  let best = 0;
  for (const t of tiers) if (qty >= t.min_qty && t.min_qty > best) [best, price] = [t.min_qty, t.price];
  return price;
}

export function discountAmount(gross: number, d: Discount): number {
  if (!d || d.value <= 0) return 0;
  const raw = d.type === "percent" ? pct(gross, Math.min(d.value, 10000)) : Math.round(d.value);
  return Math.min(Math.max(raw, 0), gross);
}

export function roundTo(total: number, step: number, mode: "nearest" | "down" = "nearest"): number {
  if (!step) return total;
  return mode === "down" ? Math.floor(total / step) * step : Math.round(total / step) * step;
}

/** Bagi diskon nota proporsional ke tiap line; sisa pembulatan masuk ke line terakhir. */
export function allocate(total: number, weights: number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (!sum || !total) return weights.map(() => 0);
  const parts = weights.map((w) => Math.floor((total * w) / sum));
  parts[parts.length - 1] += total - parts.reduce((a, b) => a + b, 0);
  return parts;
}

/** `extraDiscount`: potongan nominal tambahan di level nota (promo/voucher/tukar poin). */
export function computeCart(lines: CartLineInput[], orderDiscount: Discount, s: CartSettings, extraDiscount = 0) {
  const computed = lines.map((l) => {
    const unit_price = tierPrice(l.base_price, l.tiers, l.qty) + (l.modifiers ?? []).reduce((t, m) => t + m.price, 0);
    const gross = unit_price * l.qty;
    const discount = discountAmount(gross, l.discount);
    return { unit_price, gross, discount, line_total: gross - discount };
  });
  const subtotal = computed.reduce((t, l) => t + l.line_total, 0);
  const order_discount = Math.min(discountAmount(subtotal, orderDiscount) + Math.max(extraDiscount, 0), subtotal);
  const net = subtotal - order_discount;
  const service_charge = pct(net, s.serviceBps);
  const base = net + service_charge;
  const tax_total = s.taxInclusive ? Math.round((base * s.taxBps) / (10000 + s.taxBps)) : pct(base, s.taxBps);
  const before_rounding = s.taxInclusive ? base : base + tax_total;
  const total = roundTo(before_rounding, s.roundingStep, s.roundingMode);
  return {
    lines: computed,
    subtotal,
    order_discount,
    discount_total: order_discount + computed.reduce((t, l) => t + l.discount, 0),
    net,
    service_charge,
    tax_total,
    dpp: before_rounding - tax_total,
    rounding: total - before_rounding,
    total,
  };
}
export type CartTotals = ReturnType<typeof computeCart>;

// ===== Pembayaran =====
export const METHOD_LABEL: Record<string, string> = { cash: "Tunai", qris: "QRIS", card: "Debit/Kredit", ewallet: "E-Wallet", transfer: "Transfer" };
/** provider = bank tujuan / penyedia e-wallet / EDC; reference = no. referensi / kode approval */
export type PaymentInput = { method: PayMethod; amount: number; tendered?: number | null; provider?: string | null; reference?: string | null };

export function summarizePayments(total: number, payments: PaymentInput[]) {
  let remaining = total;
  let change = 0;
  const errors: string[] = [];
  const rows = payments.map((p) => {
    if (!Number.isInteger(p.amount) || p.amount <= 0) errors.push("Nominal pembayaran tidak valid.");
    if (p.amount > remaining) errors.push(`Pembayaran ${p.method} melebihi sisa tagihan.`);
    let rowChange: number | null = null;
    if (p.method === "cash") {
      const tendered = p.tendered ?? p.amount;
      if (tendered < p.amount) errors.push("Uang tunai kurang dari nominal.");
      rowChange = Math.max(tendered - p.amount, 0);
      change += rowChange;
    }
    remaining -= p.amount;
    return { ...p, tendered: p.method === "cash" ? p.tendered ?? p.amount : null, change: rowChange };
  });
  return { rows, paid: total - remaining, remaining: Math.max(remaining, 0), change, errors, complete: remaining === 0 && errors.length === 0 };
}

/** Pembayaran tunai dari uang yang diterima: nominal = min(uang, sisa). */
export function cashPayment(tendered: number, remaining: number): PaymentInput {
  return { method: "cash", amount: Math.min(tendered, remaining), tendered };
}

/** Tombol cepat tunai (selain "Uang Pas"): pecahan Rupiah yang umum diterima kasir. */
export const CASH_NOTES = [10000, 20000, 50000, 100000] as const;

/** Label baris pembayaran untuk layar & struk, mis. "Transfer BCA (Ref TRX-1)". */
export function payLabel(p: Pick<PaymentInput, "method" | "provider" | "reference">): string {
  const base = !p.provider ? METHOD_LABEL[p.method] : p.method === "transfer" ? `Transfer ${p.provider}` : p.provider;
  return p.reference ? `${base} (Ref ${p.reference})` : base; // ASCII: ikut tercetak di printer thermal
}

/** Bagi rata N orang: sisa pembagian masuk ke bagian pertama. */
export function splitEven(total: number, n: number): number[] {
  const share = Math.floor(total / n);
  const parts = Array.from({ length: n }, () => share);
  parts[0] += total - share * n;
  return parts;
}

// ===== HPP =====
export type RecipeLine = { qty: number; cost_per_unit: number };
export function recipeCost(lines: RecipeLine[]): number {
  return lines.reduce((t, l) => t + Math.round(l.qty * l.cost_per_unit), 0);
}
/** HPP per unit: HPP varian bila diisi, jika tidak dari resep. */
export const unitCost = (variantCost: number, recipe: RecipeLine[]) => (variantCost > 0 ? variantCost : recipeCost(recipe));

// ===== Shift =====
export function shiftExpectedCash(x: { opening: number; cashSales: number; cashRefunds?: number; cashIn: number; cashOut: number }) {
  return x.opening + x.cashSales - (x.cashRefunds ?? 0) + x.cashIn - x.cashOut;
}
export const shiftDifference = (actual: number, expected: number) => actual - expected;

// ===== Loyalitas =====
export const POINT_EARN_PER = 10_000; // 1 poin per Rp 10.000
export const POINT_VALUE = 100; // 1 poin = Rp 100 saat ditukar
export const pointsEarned = (total: number) => Math.floor(Math.max(total, 0) / POINT_EARN_PER);
