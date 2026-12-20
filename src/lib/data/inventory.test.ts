import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Plan } from "@/lib/entitlements/plans";
import { PlanError } from "@/lib/entitlements/server";
import { DEMO_FNB_ID, DEMO_RETAIL_ID } from "./demo-seed";
import { runInventory, stockLevels, voidOrRefund } from "./inventory";
import { MemoryStore, demoDb, resetDemoDb } from "./memory";
import { applyOrder, totalsFor } from "./orders";
import type { Session } from "./session";

vi.mock("next/server", async (orig) => ({ ...(await orig<object>()), connection: async () => {} }));

async function session(bizId: string, plan: Plan, role: Session["user"]["role"] = "owner"): Promise<Session> {
  const store = new MemoryStore(bizId);
  const [sub] = await store.list("subscriptions");
  const subscription = await store.update("subscriptions", sub.id, { plan });
  return { mode: "demo", business: demoDb().businesses.find((b) => b.id === bizId)!, store, subscription, plan, user: { id: "u", name: "Owner", role, permissions: [] } };
}
const variantByName = async (s: Session, name: string) => {
  const p = (await s.store.list("products")).find((x) => x.name === name)!;
  return (await s.store.list("product_variants", { product_id: p.id }))[0];
};
const outlets = async (s: Session) => {
  const all = await s.store.list("outlets");
  return { main: all.find((o) => !o.is_warehouse)!, wh: all.find((o) => o.is_warehouse)! };
};

describe("inventori", () => {
  beforeEach(() => resetDemoDb());

  it("stock opname membuat penyesuaian sebesar selisih", async () => {
    const s = await session(DEMO_RETAIL_ID, "umkm");
    const { main } = await outlets(s);
    const v = await variantByName(s, "Gula Pasir 1kg"); // stok awal 8
    const r = await runInventory(s, { action: "opname", outlet_id: main.id, counts: [{ item: { variant_id: v.id }, counted: 5 }] });
    expect(r).toMatchObject({ adjusted: 1 });
    expect((await stockLevels(s, main.id)).get(v.id)).toBe(5);
  });

  it("penyesuaian stok ditolak di paket trial (stock_basic = UMKM)", async () => {
    const s = await session(DEMO_RETAIL_ID, "trial");
    const { main } = await outlets(s);
    const v = await variantByName(s, "Gula Pasir 1kg");
    await expect(runInventory(s, { action: "adjust", outlet_id: main.id, qty: 10, note: "", item: { variant_id: v.id } })).rejects.toBeInstanceOf(PlanError);
  });

  it("transfer gudang → outlet: asal berkurang, tujuan bertambah; butuh Enterprise", async () => {
    const growing = await session(DEMO_RETAIL_ID, "growing");
    const { main, wh } = await outlets(growing);
    const v = await variantByName(growing, "Gula Pasir 1kg");
    const t = { action: "transfer" as const, from: wh.id, to: main.id, items: [{ item: { variant_id: v.id }, qty: 12 }], note: "" };
    await expect(runInventory(growing, t)).rejects.toBeInstanceOf(PlanError);
    const s = await session(DEMO_RETAIL_ID, "enterprise");
    await runInventory(s, t);
    expect((await stockLevels(s, wh.id)).get(v.id)).toBe(32 - 12);
    expect((await stockLevels(s, main.id)).get(v.id)).toBe(8 + 12);
    await expect(runInventory(s, { ...t, items: [{ item: { variant_id: v.id }, qty: 999 }] })).rejects.toMatchObject({ code: "INSUFFICIENT_STOCK" });
  });

  it("terima PO menambah stok, memperbarui HPP, dan tidak bisa diterima dua kali", async () => {
    const s = await session(DEMO_RETAIL_ID, "enterprise");
    const { main } = await outlets(s);
    const v = await variantByName(s, "Teh Botol 350ml");
    const po = await s.store.insert("purchase_orders", { outlet_id: main.id, supplier_name: "PT Sosro", status: "ordered", items: [{ variant_id: v.id, qty: 48, cost: 4200 }], total: 201600 });
    const before = (await stockLevels(s, main.id)).get(v.id)!;
    await runInventory(s, { action: "po_receive", po_id: po.id });
    expect((await stockLevels(s, main.id)).get(v.id)).toBe(before + 48);
    expect((await s.store.get("product_variants", v.id))!.cost).toBe(4200);
    await expect(runInventory(s, { action: "po_receive", po_id: po.id })).rejects.toMatchObject({ status: 409 });
  });

  it("kasir tidak boleh menyesuaikan stok", async () => {
    const s = await session(DEMO_RETAIL_ID, "enterprise", "cashier");
    const { main } = await outlets(s);
    await expect(runInventory(s, { action: "opname", outlet_id: main.id, counts: [{ item: { variant_id: "x" }, counted: 1 }] })).rejects.toMatchObject({ status: 403 });
  });
});

describe("void & refund", () => {
  beforeEach(() => resetDemoDb());

  async function sell(s: Session, name: string, qty: number) {
    const { main } = await outlets(s);
    const v = await variantByName(s, name);
    const base = { client_tx_id: crypto.randomUUID(), outlet_id: main.id, order_type: "takeaway" as const, status: "paid" as const, created_at: new Date().toISOString(), points_redeemed: 0, items: [{ variant_id: v.id, name, qty, unit_price: v.price, modifiers: [] }], payments: [], total: 0 };
    const total = totalsFor(base, main).total;
    const r = await applyOrder(s, { ...base, total, payments: [{ method: "cash", amount: total }] });
    return { orderId: r.order_id!, v, main };
  }

  it("refund (retur) mengembalikan stok, status refunded, tercatat di audit", async () => {
    const s = await session(DEMO_RETAIL_ID, "enterprise");
    const { orderId, v, main } = await sell(s, "Teh Botol 350ml", 4);
    const mid = (await stockLevels(s, main.id)).get(v.id)!;
    await voidOrRefund(s, orderId, { action: "refund", reason: "Barang rusak" });
    expect((await stockLevels(s, main.id)).get(v.id)).toBe(mid + 4);
    expect((await s.store.get("orders", orderId))!.status).toBe("refunded");
    const [log] = (await s.store.list("audit_logs")).filter((l) => l.action === "refund");
    expect(log).toMatchObject({ entity_id: orderId, actor: "Owner" });
    await expect(voidOrRefund(s, orderId, { action: "refund", reason: "dua kali" })).rejects.toMatchObject({ status: 409 });
  });

  it("void order F&B mengembalikan bahan baku", async () => {
    const s = await session(DEMO_FNB_ID, "growing");
    const roti = (await s.store.list("ingredients")).find((g) => g.name === "Roti")!;
    const { main } = await outlets(s);
    const start = (await stockLevels(s, main.id)).get(roti.id)!;
    const { orderId } = await sell(s, "Roti Bakar Coklat", 2);
    expect((await stockLevels(s, main.id)).get(roti.id)).toBe(start - 2);
    await voidOrRefund(s, orderId, { action: "void", reason: "Salah input" });
    expect((await stockLevels(s, main.id)).get(roti.id)).toBe(start);
  });

  it("kasir tidak punya izin refund", async () => {
    const owner = await session(DEMO_RETAIL_ID, "enterprise");
    const { orderId } = await sell(owner, "Teh Botol 350ml", 1);
    const cashier = await session(DEMO_RETAIL_ID, "enterprise", "cashier");
    await expect(voidOrRefund(cashier, orderId, { action: "refund", reason: "coba" })).rejects.toMatchObject({ status: 403 });
  });
});
