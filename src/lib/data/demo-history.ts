import { applyOrder, totalsFor } from "./orders";
import { MemoryStore, demoDb } from "./memory";
import type { Session } from "./session";
import type { PayMethod } from "./types";

const HISTORY_NOTE = "Riwayat demo";
const DAY = 86_400_000;

// PRNG deterministik agar grafik demo sama setiap kali server start
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Isi 30 hari transaksi lampau (sekali per bisnis) supaya laporan demo tidak kosong. Stok yang terpakai di-restok. */
export async function seedDemoHistory(businessId: string, days = 30) {
  const store = new MemoryStore(businessId);
  if ((await store.list("orders", { note: HISTORY_NOTE })).length) return;
  const business = demoDb().businesses.find((b) => b.id === businessId);
  if (!business) return;
  const [sub] = await store.list("subscriptions");
  const s: Session = { mode: "demo", business, store, subscription: { ...sub, plan: "enterprise" }, plan: "enterprise", user: { id: "seed", name: "Sistem", role: "owner", permissions: [] } };
  const rand = rng(businessId.charCodeAt(businessId.length - 1));
  const pick = <T,>(xs: T[]) => xs[Math.floor(rand() * xs.length)];

  const outlets = (await store.list("outlets")).filter((o) => !o.is_warehouse);
  const products = await store.list("products");
  const variants = (await store.list("product_variants")).filter((v) => products.some((p) => p.id === v.product_id));
  const customers = await store.list("customers");
  const cashier = (await store.list("users_roles")).find((u) => u.role === "cashier");
  const movementsBefore = new Set((await store.list("stock_movements")).map((m) => m.id));
  const methods: PayMethod[] = ["cash", "cash", "qris", "qris", "ewallet", "card"];

  for (let d = days; d >= 1; d--) {
    for (const [oi, outlet] of outlets.entries()) {
      const dayStart = Math.floor(Date.now() / DAY) * DAY - d * DAY; // 00:00 UTC = 07:00 WIB
      const opened = new Date(dayStart + 1_800_000).toISOString();
      const shift = await store.insert("shifts", { outlet_id: outlet.id, cashier_id: cashier?.id ?? null, opened_at: opened, opening_cash: 200000, cash_in: 0, cash_out: 0, expected_cash: null, actual_cash: null, difference: null });
      const weekend = [0, 6].includes(new Date(dayStart).getUTCDay());
      const count = Math.round((oi === 0 ? 9 : 5) * (weekend ? 1.4 : 1) * (0.7 + rand() * 0.6));
      let cash = 0;
      for (let n = 0; n < count; n++) {
        const at = new Date(dayStart + (1 + rand() * 13) * 3_600_000).toISOString(); // 08–21 WIB
        const lines = Array.from({ length: 1 + Math.floor(rand() * 3) }, () => pick(variants));
        const items = [...new Set(lines)].map((v) => ({ variant_id: v.id, name: products.find((p) => p.id === v.product_id)!.name, qty: 1 + Math.floor(rand() * 2), unit_price: v.price, modifiers: [] }));
        const draft = { client_tx_id: crypto.randomUUID(), outlet_id: outlet.id, shift_id: shift.id, order_type: "takeaway" as const, status: "paid" as const, created_at: at, note: HISTORY_NOTE, points_redeemed: 0, items, order_discount: null };
        const total = totalsFor(draft, outlet).total;
        const method = pick(methods);
        if (method === "cash") cash += total;
        await applyOrder(s, { ...draft, cashier_id: cashier?.id ?? null, customer_id: rand() < 0.2 ? pick(customers).id : null, total, payments: [{ method, amount: total, tendered: total }] });
      }
      const expense = oi === 0 && d % 3 === 0 ? 25000 + Math.floor(rand() * 4) * 25000 : 0;
      if (expense) await store.insert("cash_movements", { shift_id: shift.id, outlet_id: outlet.id, type: "out", amount: expense, note: pick(["Beli es batu", "Bayar parkir & kebersihan", "Beli galon", "Ongkos kirim"]), created_at: new Date(dayStart + 6 * 3_600_000).toISOString() });
      const expected = 200000 + cash - expense;
      const diff = rand() < 0.8 ? 0 : pick([-5000, -2000, 1000, 3000]);
      await store.update("shifts", shift.id, { closed_at: new Date(dayStart + 15 * 3_600_000).toISOString(), cash_out: expense, expected_cash: expected, actual_cash: expected + diff, difference: diff });
    }
  }
  for (const o of await store.list("orders", { note: HISTORY_NOTE })) await store.update("orders", o.id, { kitchen_status: "served" });
  // restok sebanyak yang terjual di riwayat, agar stok demo hari ini tetap sama seperti seed
  const restock = new Map<string, { outlet_id: string; variant_id: string | null; ingredient_id: string | null; qty: number }>();
  for (const m of await store.list("stock_movements")) {
    if (movementsBefore.has(m.id) || m.type !== "sale") continue;
    const k = `${m.outlet_id}|${m.variant_id}|${m.ingredient_id}`;
    const r = restock.get(k) ?? { outlet_id: m.outlet_id, variant_id: m.variant_id, ingredient_id: m.ingredient_id, qty: 0 };
    r.qty -= m.qty;
    restock.set(k, r);
  }
  for (const r of restock.values()) await store.insert("stock_movements", { ...r, type: "purchase", note: "Restok (riwayat demo)", created_at: new Date(Date.now() - (days + 1) * DAY).toISOString() });
}
