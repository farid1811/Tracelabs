import { beforeEach, describe, expect, it } from "vitest";
import type { Plan } from "@/lib/entitlements/plans";
import type { OrderPayload } from "@/lib/pos/payload";
import { DEMO_FNB_ID, DEMO_RETAIL_ID } from "./demo-seed";
import { MemoryStore, demoDb, resetDemoDb } from "./memory";
import { applyOrder, applyShift, totalsFor } from "./orders";
import type { Session } from "./session";

async function session(bizId: string, plan: Plan): Promise<Session> {
  const store = new MemoryStore(bizId);
  const [sub] = await store.list("subscriptions");
  const subscription = await store.update("subscriptions", sub.id, { plan });
  return { mode: "demo", business: demoDb().businesses.find((b) => b.id === bizId)!, store, subscription, plan, user: { id: "u", name: "Kasir", role: "owner", permissions: [] } };
}

async function payload(s: Session, productName: string, qty = 1, over: Partial<OrderPayload> = {}): Promise<OrderPayload> {
  const [outlet] = (await s.store.list("outlets")).filter((o) => !o.is_warehouse);
  const product = (await s.store.list("products")).find((p) => p.name === productName)!;
  const [v] = await s.store.list("product_variants", { product_id: product.id });
  const base = {
    client_tx_id: crypto.randomUUID(), outlet_id: outlet.id, order_type: "takeaway" as const, status: "paid" as const,
    created_at: new Date().toISOString(), points_redeemed: 0,
    items: [{ variant_id: v.id, name: product.name, qty, unit_price: v.price, modifiers: [] }],
    payments: [], total: 0, ...over,
  };
  const total = totalsFor(base, outlet).total;
  return { ...base, total, payments: over.payments ?? (base.status === "paid" ? [{ method: "cash", amount: total, tendered: total }] : []) };
}

const stockOf = async (s: Session, key: "variant_id" | "ingredient_id", id: string) =>
  (await s.store.list("stock_movements")).filter((m) => m[key] === id).reduce((a, m) => a + m.qty, 0);

describe("applyOrder", () => {
  beforeEach(() => resetDemoDb());

  it("sync dua kali payload sama → 1 order (kiriman kedua duplicate)", async () => {
    const s = await session(DEMO_RETAIL_ID, "umkm");
    const p = await payload(s, "Air Mineral 600ml", 2);
    const a = await applyOrder(s, p);
    const b = await applyOrder(s, p);
    expect(a.status).toBe("created");
    expect(b).toMatchObject({ status: "duplicate", order_id: a.order_id });
    expect((await s.store.list("orders", { client_tx_id: p.client_tx_id })).length).toBe(1);
  });

  it("retail: stok varian berkurang & HPP tercatat", async () => {
    const s = await session(DEMO_RETAIL_ID, "umkm");
    const p = await payload(s, "Air Mineral 600ml", 3);
    const vid = p.items[0].variant_id;
    const before = await stockOf(s, "variant_id", vid);
    await applyOrder(s, p);
    expect(await stockOf(s, "variant_id", vid)).toBe(before - 3);
    const [o] = await s.store.list("orders", { client_tx_id: p.client_tx_id });
    expect(o.cogs).toBe(3 * 2500);
  });

  it("F&B Growing: bahan baku terpotong sesuai resep, HPP dari resep", async () => {
    const s = await session(DEMO_FNB_ID, "growing");
    const p = await payload(s, "Es Kopi Susu Senja", 2);
    const kopi = (await s.store.list("ingredients")).find((g) => g.name === "Biji Kopi")!;
    const before = await stockOf(s, "ingredient_id", kopi.id);
    await applyOrder(s, p);
    expect(await stockOf(s, "ingredient_id", kopi.id)).toBe(before - 36);
    const [o] = await s.store.list("orders", { client_tx_id: p.client_tx_id });
    expect(o.cogs).toBe(2 * (18 * 250 + 150 * 20 + 20 * 30));
  });

  it("split payment: bank tujuan & no. referensi tersimpan per baris pembayaran", async () => {
    const s = await session(DEMO_RETAIL_ID, "umkm");
    const p = await payload(s, "Beras Premium 5kg");
    const r = await applyOrder(s, { ...p, payments: [
      { method: "transfer", amount: 50000, provider: "BCA", reference: "TRX-77" },
      { method: "cash", amount: p.total - 50000, tendered: 50000 },
    ] });
    const pays = await s.store.list("order_payments", { order_id: r.order_id });
    expect(pays.map((x) => [x.method, x.amount, x.provider, x.reference])).toEqual([
      ["transfer", 50000, "BCA", "TRX-77"],
      ["cash", p.total - 50000, null, null],
    ]);
  });

  it("total tidak cocok ditolak TOTAL_MISMATCH", async () => {
    const s = await session(DEMO_RETAIL_ID, "umkm");
    const p = await payload(s, "Air Mineral 600ml");
    const r = await applyOrder(s, { ...p, total: p.total - 1, payments: [{ method: "cash", amount: p.total - 1 }] });
    expect(r).toMatchObject({ status: "rejected", code: "TOTAL_MISMATCH" });
  });

  it("pembayaran kurang ditolak", async () => {
    const s = await session(DEMO_RETAIL_ID, "umkm");
    const p = await payload(s, "Air Mineral 600ml", 1, { payments: [{ method: "cash", amount: 1000, tendered: 1000 }] });
    expect((await applyOrder(s, p)).code).toBe("PAYMENT_INCOMPLETE");
  });

  it("open bill butuh paket Growing; lalu dibayar → update order yang sama + stok baru terpotong saat lunas", async () => {
    const umkm = await session(DEMO_FNB_ID, "umkm");
    expect((await applyOrder(umkm, await payload(umkm, "Matcha Latte", 1, { status: "open" }))).code).toBe("PLAN_UPGRADE_REQUIRED");
    const s = await session(DEMO_FNB_ID, "growing");
    const open = await payload(s, "Roti Bakar Coklat", 1, { status: "open", order_type: "dine_in" });
    const roti = (await s.store.list("ingredients")).find((g) => g.name === "Roti")!;
    const before = await stockOf(s, "ingredient_id", roti.id);
    expect((await applyOrder(s, open)).status).toBe("created");
    expect(await stockOf(s, "ingredient_id", roti.id)).toBe(before);
    const paid = { ...open, status: "paid" as const, payments: [{ method: "qris" as const, amount: open.total }] };
    const r = await applyOrder(s, paid);
    expect(r.status).toBe("updated");
    expect(await stockOf(s, "ingredient_id", roti.id)).toBe(before - 1);
    expect((await s.store.list("orders", { client_tx_id: open.client_tx_id }))[0].status).toBe("paid");
  });

  it("kuota trial 150 transaksi/bulan ditegakkan server", async () => {
    const s = await session(DEMO_RETAIL_ID, "trial");
    const [outlet] = await s.store.list("outlets");
    for (let i = 0; i < 150; i++) await s.store.insert("orders", { outlet_id: outlet.id, client_tx_id: `x${i}`, order_type: "takeaway", status: "paid" });
    const r = await applyOrder(s, await payload(s, "Air Mineral 600ml"));
    expect(r).toMatchObject({ status: "rejected", code: "PLAN_UPGRADE_REQUIRED" });
  });

  it("harga beda dari katalog tetap diterima tapi tercatat di audit", async () => {
    const s = await session(DEMO_RETAIL_ID, "umkm");
    const p = await payload(s, "Air Mineral 600ml");
    p.items[0].unit_price = 1000;
    const [outlet] = await s.store.list("outlets");
    p.total = totalsFor(p, outlet).total;
    p.payments = [{ method: "cash", amount: p.total }];
    expect((await applyOrder(s, p)).status).toBe("created");
    expect((await s.store.list("audit_logs"))[0].action).toBe("price_mismatch");
  });
});

describe("applyShift", () => {
  beforeEach(() => resetDemoDb());

  it("tutup shift: uang seharusnya = modal + tunai + kas masuk − kas keluar, selisih dihitung", async () => {
    const s = await session(DEMO_RETAIL_ID, "umkm");
    const [outlet] = await s.store.list("outlets");
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const shift = {
      id, outlet_id: outlet.id, opened_at: now, opening_cash: 200000,
      movements: [
        { id: crypto.randomUUID(), type: "in", amount: 50000, note: "Tambah kembalian", created_at: now },
        { id: crypto.randomUUID(), type: "out", amount: 20000, note: "Beli es batu", created_at: now },
      ],
    };
    expect((await applyShift(s, shift, false)).status).toBe("updated");
    const p = await payload(s, "Air Mineral 600ml", 5, { shift_id: id });
    await applyOrder(s, p);
    await applyShift(s, { ...shift, closed_at: now, actual_cash: 240000 }, true);
    const row = (await s.store.get("shifts", id))!;
    expect(row).toMatchObject({ cash_in: 50000, cash_out: 20000, expected_cash: 230000 + p.total, actual_cash: 240000 });
    expect(row.difference).toBe(240000 - (230000 + p.total));
    expect((await applyShift(s, shift, false)).status).toBe("duplicate");
  });

  it("shift butuh paket UMKM", async () => {
    const s = await session(DEMO_RETAIL_ID, "trial");
    const r = await applyShift(s, { id: crypto.randomUUID(), outlet_id: "x", opened_at: new Date().toISOString(), opening_cash: 0 }, false);
    expect(r.code).toBe("PLAN_UPGRADE_REQUIRED");
  });
});

describe("orderHooks: voucher & poin divalidasi server", () => {
  beforeEach(() => resetDemoDb());
  const AT = "2026-12-21T03:00:00.000Z"; // 10:00 WIB, di luar happy hour

  it("voucher + tukar poin: total cocok, kuota & poin pelanggan ter-update", async () => {
    const { orderHooks } = await import("./order-hooks");
    const s = await session(DEMO_RETAIL_ID, "enterprise");
    const rina = (await s.store.list("customers")).find((c) => c.name.startsWith("Rina"))!;
    const [outlet] = (await s.store.list("outlets")).filter((o) => !o.is_warehouse);
    const raw = await payload(s, "Beras Premium 5kg", 1, { created_at: AT, customer_id: rina.id, promo_code: "HEMAT10", points_redeemed: 42 });
    const total = totalsFor(raw, outlet, 7800 + 4200).total;
    const p = { ...raw, total, payments: [{ method: "cash" as const, amount: total, tendered: total }] };
    expect(total).toBe(66000);
    expect((await applyOrder(s, p, orderHooks)).status).toBe("created");
    const [o] = await s.store.list("orders", { client_tx_id: p.client_tx_id });
    expect(o).toMatchObject({ points_redeemed: 42, points_earned: 6, promo_id: expect.any(String) });
    expect((await s.store.get("customers", rina.id))!.points).toBe(6);
    expect((await s.store.get("promos", o.promo_id!))!.used_count).toBe(1);
  });

  it("voucher salah / poin melebihi saldo / tanpa fitur promo → ditolak", async () => {
    const { orderHooks } = await import("./order-hooks");
    const s = await session(DEMO_RETAIL_ID, "enterprise");
    const andi = (await s.store.list("customers")).find((c) => c.name.startsWith("Andi"))!;
    expect((await applyOrder(s, await payload(s, "Beras Premium 5kg", 1, { created_at: AT, promo_code: "NGAWUR" }), orderHooks)).code).toBe("PROMO_INVALID");
    expect((await applyOrder(s, await payload(s, "Beras Premium 5kg", 1, { created_at: AT, customer_id: andi.id, points_redeemed: 50 }), orderHooks)).code).toBe("POINTS_INVALID");
    const umkm = await session(DEMO_RETAIL_ID, "umkm");
    expect((await applyOrder(umkm, await payload(umkm, "Beras Premium 5kg", 1, { created_at: AT, promo_code: "HEMAT10" }), orderHooks)).code).toBe("PLAN_UPGRADE_REQUIRED");
  });
});

describe("commitOrder (demo) atomik", () => {
  beforeEach(() => resetDemoDb());
  const snapshot = async (s: Session) => JSON.stringify(await Promise.all((["orders", "order_items", "order_payments", "stock_movements", "customers", "promos"] as const).map((t) => s.store.list(t))));

  it("gagal di tengah (setelah order & item ditulis) → semua dibatalkan", async () => {
    const s = await session(DEMO_RETAIL_ID, "enterprise");
    const before = await snapshot(s);
    const boom = { get outlet_id(): string { throw new Error("disk penuh"); } } as never;
    const [o] = await s.store.list("outlets");
    await expect(s.store.commitOrder({
      order: { client_tx_id: crypto.randomUUID(), outlet_id: o.id, status: "paid", total: 1000, created_at: new Date().toISOString() } as never,
      items: [{ variant_id: "v", name: "X", qty: 1, unit_price: 1000, modifiers: [], discount: 0, line_total: 1000, cost: 0, note: null }],
      payments: [{ method: "cash", amount: 1000, tendered: 1000, change: 0, provider: null, reference: null }],
      stock: [boom], customer: null, promo_id: null,
    })).rejects.toThrow("disk penuh");
    expect(await snapshot(s)).toBe(before);
  });

  it("open bill lalu dibayar: item diganti, stok & poin hanya sekali; kiriman ulang = duplicate", async () => {
    const s = await session(DEMO_RETAIL_ID, "enterprise");
    const rina = (await s.store.list("customers")).find((c) => c.name.startsWith("Rina"))!;
    const open = await payload(s, "Beras Premium 5kg", 1, { status: "open", customer_id: rina.id });
    // open bill butuh fnb_full; paket enterprise punya
    expect((await applyOrder(s, open)).status).toBe("created");
    const vid = open.items[0].variant_id;
    const stockBefore = await stockOf(s, "variant_id", vid);
    const paid = await payload(s, "Beras Premium 5kg", 2, { client_tx_id: open.client_tx_id, created_at: open.created_at, customer_id: rina.id });
    expect((await applyOrder(s, paid)).status).toBe("updated");
    expect((await applyOrder(s, paid)).status).toBe("duplicate");
    const [order] = await s.store.list("orders", { client_tx_id: open.client_tx_id });
    expect((await s.store.list("order_items", { order_id: order.id })).map((i) => i.qty)).toEqual([2]);
    expect(await stockOf(s, "variant_id", vid)).toBe(stockBefore - 2);
    expect((await s.store.get("customers", rina.id))!.points).toBe(42 + Math.floor(order.total / 10000));
  });
});
