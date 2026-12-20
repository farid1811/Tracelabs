import { hasFeature, type Feature } from "@/lib/entitlements/plans";
import { PlanError, assertFeature, assertQuota, countQuota } from "@/lib/entitlements/server";
import { computeCart, pointsEarned, shiftDifference, shiftExpectedCash, summarizePayments, unitCost } from "@/lib/pos/cart";
import { orderPayloadSchema, shiftPayloadSchema, type OrderPayload, type ShiftPayload, type SyncResult } from "@/lib/pos/payload";
import { audit } from "./audit";
import type { Session } from "./session";
import type { OrderCommit } from "./store";
import type { Order, Variant } from "./types";

export class Reject extends Error {
  constructor(public code: string, message: string) {
    super(message);
  }
}

function need(s: Session, f: Feature) {
  if (!hasFeature(s.plan, f)) throw new Reject("PLAN_UPGRADE_REQUIRED", `Fitur ${f} tidak tersedia di paket ini.`);
}

/** Hitung ulang total dari item mentah dengan pengaturan outlet (server tidak percaya total klien). */
export function totalsFor(p: Pick<OrderPayload, "items" | "order_discount">, outlet: { service_charge_bps: number; tax_bps: number; tax_inclusive: boolean; rounding_step: number }, extraDiscount = 0) {
  return computeCart(
    p.items.map((i) => ({ base_price: i.unit_price, modifiers: i.modifiers, qty: i.qty, discount: i.discount })),
    p.order_discount,
    { serviceBps: outlet.service_charge_bps, taxBps: outlet.tax_bps, taxInclusive: outlet.tax_inclusive, roundingStep: outlet.rounding_step },
    extraDiscount,
  );
}

/**
 * Simpan satu order dari kasir (idempotent per client_tx_id).
 * Semua validasi & hitungan di sini; penulisan lewat `store.commitOrder` dalam satu transaksi
 * (Supabase: RPC `apply_order`, demo: MemoryStore dengan rollback).
 */
export async function applyOrder(s: Session, raw: unknown, hooks: OrderHooks = {}): Promise<SyncResult> {
  const parsed = orderPayloadSchema.safeParse(raw);
  const txId = (raw as { client_tx_id?: string })?.client_tx_id;
  if (!parsed.success) return { client_tx_id: txId, status: "rejected", code: "VALIDATION_ERROR", error: parsed.error.issues[0]?.message };
  const p = parsed.data;
  try {
    const [existing] = await s.store.list("orders", { client_tx_id: p.client_tx_id });
    if (existing && existing.status !== "open") return { client_tx_id: p.client_tx_id, status: "duplicate", order_id: existing.id };

    const outlet = await s.store.get("outlets", p.outlet_id);
    if (!outlet) throw new Reject("NOT_FOUND", "Outlet tidak ditemukan.");
    if (p.status === "open" || p.table_id) need(s, "fnb_full");
    if (p.shift_id) need(s, "shift");
    if (p.customer_id || p.points_redeemed) need(s, "crm");
    if (p.promo_code) need(s, "promo");
    const sub = s.subscription;
    if (sub?.plan === "trial" && sub.trial_ends_at && p.created_at >= sub.trial_ends_at)
      throw new Reject("PLAN_UPGRADE_REQUIRED", "Transaksi dibuat setelah masa trial berakhir.");
    if (!existing) assertQuota(s, "transactionsPerMonth", await countQuota(s, "transactionsPerMonth"));

    const variants = new Map((await s.store.list("product_variants")).map((v) => [v.id, v]));
    for (const i of p.items) if (!variants.has(i.variant_id)) throw new Reject("NOT_FOUND", `Produk "${i.name}" sudah tidak ada.`);

    const extra = hooks.discount ? await hooks.discount(s, p, totalsFor(p, outlet)) : { amount: 0 };
    const t = totalsFor(p, outlet, extra.amount);
    if (t.total !== p.total) throw new Reject("TOTAL_MISMATCH", `Total tidak cocok (server ${t.total}, kasir ${p.total}).`);

    const pay = summarizePayments(t.total, p.payments);
    if (p.status === "paid" && !pay.complete) throw new Reject("PAYMENT_INCOMPLETE", pay.errors[0] ?? "Pembayaran belum lunas.");

    const recipes = await s.store.list("recipes");
    const ingredients = new Map((await s.store.list("ingredients")).map((g) => [g.id, g]));
    const costOf = (v: Variant) =>
      unitCost(v.cost, recipes.filter((r) => r.variant_id === v.id).map((r) => ({ qty: r.qty, cost_per_unit: ingredients.get(r.ingredient_id)?.cost_per_unit ?? 0 })));
    const lines = p.items.map((i, idx) => ({ ...i, ...t.lines[idx], cost: costOf(variants.get(i.variant_id)!) * i.qty }));

    const fields: Partial<Order> = {
      outlet_id: p.outlet_id,
      shift_id: p.shift_id ?? null,
      client_tx_id: p.client_tx_id,
      order_type: p.order_type,
      table_id: p.table_id ?? null,
      customer_id: p.customer_id ?? null,
      cashier_id: p.cashier_id ?? null,
      promo_id: extra.promoId ?? null,
      status: p.status,
      subtotal: t.subtotal,
      discount_total: t.discount_total,
      service_charge: t.service_charge,
      tax_total: t.tax_total,
      rounding: t.rounding,
      total: t.total,
      cogs: lines.reduce((a, l) => a + l.cost, 0),
      points_redeemed: p.points_redeemed,
      note: p.note ?? null,
      created_at: existing?.created_at ?? p.created_at,
      paid_at: p.status === "paid" ? new Date().toISOString() : null,
    };

    const paid = p.status === "paid";
    const earned = paid && p.customer_id ? pointsEarned(t.total) : 0;
    fields.points_earned = earned;
    const commit = await s.store.commitOrder({
      order: fields as OrderCommit["order"],
      items: lines.map((l) => ({ variant_id: l.variant_id, name: l.name, qty: l.qty, unit_price: l.unit_price, modifiers: l.modifiers, discount: l.discount, line_total: l.line_total, cost: l.cost, note: l.note ?? null })),
      payments: pay.rows.map((r) => ({ method: r.method, amount: r.amount, tendered: r.tendered, change: r.change, provider: r.provider || null, reference: r.reference || null })),
      stock: paid ? await stockMoves(s, p.outlet_id, p.items, variants) : [],
      customer: paid && p.customer_id ? { id: p.customer_id, points_delta: earned - p.points_redeemed, spent_delta: t.total } : null,
      promo_id: extra.promoId ?? null,
    });
    // dikirim bersamaan dari perangkat lain → sudah tersimpan, jangan dobel
    if (commit.duplicate) return { client_tx_id: p.client_tx_id, status: "duplicate", order_id: commit.order_id };
    const order = { ...(fields as Order), id: commit.order_id, business_id: s.business.id };

    // harga di luar daftar harga saat ini (mis. katalog berubah saat offline) tetap diterima tapi ditandai untuk ditinjau
    for (const i of p.items) {
      const v = variants.get(i.variant_id)!;
      if (![v.price, ...v.wholesale_tiers.map((x) => x.price)].includes(i.unit_price))
        await audit(s, "price_mismatch", "order_items", null, { variant_id: v.id, price: v.price }, { client_tx_id: p.client_tx_id, unit_price: i.unit_price });
    }

    if (paid) await hooks.afterPaid?.(s, order, p);
    return { client_tx_id: p.client_tx_id, status: existing ? "updated" : "created", order_id: commit.order_id };
  } catch (e) {
    if (e instanceof Reject) return { client_tx_id: p.client_tx_id, status: "rejected", code: e.code, error: e.message };
    if (e instanceof PlanError) return { client_tx_id: p.client_tx_id, status: "rejected", code: e.body.code, error: e.body.message };
    throw e;
  }
}

export type OrderHooks = {
  /** diskon tambahan dari server (promo/voucher/poin); promoId ikut disimpan atomik */
  discount?: (s: Session, p: OrderPayload, base: ReturnType<typeof totalsFor>) => Promise<{ amount: number; promoId?: string | null }>;
  /** efek samping di luar DB (webhook), dijalankan setelah order tersimpan */
  afterPaid?: (s: Session, order: Order, p: OrderPayload) => Promise<void>;
};

/** Mutasi stok order: F&B dengan resep → bahan baku; selain itu → stok varian (jika produk melacak stok). */
export async function stockMoves(s: Session, outletId: string, items: { variant_id: string; qty: number }[], variants: Map<string, Variant>, sign = -1, type: "sale" | "return" = "sale") {
  const recipes = await s.store.list("recipes");
  const products = new Map((await s.store.list("products")).map((p) => [p.id, p]));
  const useRecipes = hasFeature(s.plan, "fnb_full");
  const moves: OrderCommit["stock"] = [];
  for (const i of items) {
    const recipe = useRecipes ? recipes.filter((r) => r.variant_id === i.variant_id) : [];
    if (recipe.length) {
      for (const r of recipe) moves.push({ outlet_id: outletId, variant_id: null, ingredient_id: r.ingredient_id, type, qty: sign * r.qty * i.qty });
    } else if (products.get(variants.get(i.variant_id)?.product_id ?? "")?.track_stock) {
      moves.push({ outlet_id: outletId, variant_id: i.variant_id, ingredient_id: null, type, qty: sign * i.qty });
    }
  }
  return moves;
}

export async function deductStock(s: Session, order: Order, items: { variant_id: string; qty: number }[], variants: Map<string, Variant>, sign = -1, type: "sale" | "return" = "sale") {
  for (const m of await stockMoves(s, order.outlet_id, items, variants, sign, type)) await s.store.insert("stock_movements", { ...m, ref_id: order.id });
}

/** Shift dari perangkat: buka (upsert) + kas masuk/keluar; tutup dihitung setelah order batch tersimpan. */
export async function applyShift(s: Session, raw: unknown, close: boolean): Promise<SyncResult> {
  const parsed = shiftPayloadSchema.safeParse(raw);
  const sid = (raw as { id?: string })?.id;
  if (!parsed.success) return { shift_id: sid, status: "rejected", code: "VALIDATION_ERROR", error: parsed.error.issues[0]?.message };
  const p: ShiftPayload = parsed.data;
  try {
    assertFeature(s, "shift");
    let shift = await s.store.get("shifts", p.id);
    if (shift?.closed_at) return { shift_id: p.id, status: "duplicate" };
    if (!shift) shift = await s.store.insert("shifts", { id: p.id, outlet_id: p.outlet_id, cashier_id: p.cashier_id ?? null, opened_at: p.opened_at, opening_cash: p.opening_cash });
    const known = new Set((await s.store.list("cash_movements", { shift_id: p.id })).map((m) => m.id));
    for (const m of p.movements)
      if (!known.has(m.id)) await s.store.insert("cash_movements", { id: m.id, shift_id: p.id, outlet_id: p.outlet_id, type: m.type, amount: m.amount, note: m.note, created_at: m.created_at });
    const moves = await s.store.list("cash_movements", { shift_id: p.id });
    const cash_in = moves.filter((m) => m.type === "in").reduce((a, m) => a + m.amount, 0);
    const cash_out = moves.filter((m) => m.type === "out").reduce((a, m) => a + m.amount, 0);
    const patch: Record<string, unknown> = { cash_in, cash_out };
    if (close && p.closed_at && p.actual_cash != null) {
      const expected = shiftExpectedCash({ opening: shift.opening_cash, cashSales: await cashSales(s, p.id), cashIn: cash_in, cashOut: cash_out });
      Object.assign(patch, { closed_at: p.closed_at, actual_cash: p.actual_cash, expected_cash: expected, difference: shiftDifference(p.actual_cash, expected) });
    }
    await s.store.update("shifts", p.id, patch);
    return { shift_id: p.id, status: "updated" };
  } catch (e) {
    if (e instanceof PlanError) return { shift_id: p.id, status: "rejected", code: e.body.code, error: e.body.message };
    throw e;
  }
}

/** Uang tunai yang masuk laci untuk shift (order lunas; void/refund tidak dihitung). */
export async function cashSales(s: Session, shiftId: string) {
  const orders = (await s.store.list("orders", { shift_id: shiftId })).filter((o) => o.status === "paid");
  let total = 0;
  for (const o of orders) total += (await s.store.list("order_payments", { order_id: o.id })).filter((p) => p.method === "cash").reduce((a, p) => a + p.amount, 0);
  return total;
}
