import { beforeEach, describe, expect, it } from "vitest";
import { MemoryStore, resetDemoDb } from "@/lib/data/memory";
import { DEMO_FNB_ID, DEMO_RETAIL_ID } from "@/lib/data/demo-seed";
import type { Subscription } from "@/lib/data/types";
import { PlanError, assertFeature, assertQuota, assertWritable, countQuota } from "./server";

const sub = (plan: Subscription["plan"], trial_ends_at: string | null = null) =>
  ({ plan, subscription: { plan, trial_ends_at } as Subscription });

function thrown(fn: () => void) {
  try {
    fn();
  } catch (e) {
    return e as PlanError;
  }
  throw new Error("tidak melempar");
}

describe("guard entitlement server", () => {
  it("assertFeature melempar 403 body sesuai kontrak", () => {
    const e = thrown(() => assertFeature(sub("growing"), "kds"));
    expect(e).toBeInstanceOf(PlanError);
    expect(e.body).toMatchObject({ code: "PLAN_UPGRADE_REQUIRED", feature: "kds", requiredPlan: "enterprise" });
    expect(() => assertFeature(sub("enterprise"), "kds")).not.toThrow();
  });
  it("assertQuota: tepat di limit ditolak dengan paket minimum", () => {
    expect(() => assertQuota(sub("trial"), "products", 49)).not.toThrow();
    const e = thrown(() => assertQuota(sub("trial"), "products", 50));
    expect(e.body).toMatchObject({ quota: "products", limit: 50, requiredPlan: "umkm" });
    expect(() => assertQuota(sub("enterprise"), "outlets", 999)).not.toThrow();
  });
  it("assertWritable menolak trial kedaluwarsa", () => {
    const now = new Date("2026-12-20T00:00:00Z");
    expect(thrown(() => assertWritable(sub("trial", "2026-12-01T00:00:00Z"), now)).body.reason).toBe("trial_expired");
    expect(() => assertWritable(sub("trial", "2027-01-01T00:00:00Z"), now)).not.toThrow();
  });
});

describe("countQuota & isolasi bisnis", () => {
  beforeEach(() => resetDemoDb());
  it("menghitung hanya data milik bisnis sendiri", async () => {
    const fnb = new MemoryStore(DEMO_FNB_ID);
    const retail = new MemoryStore(DEMO_RETAIL_ID);
    expect(await countQuota({ store: fnb }, "products")).toBe(7);
    expect(await countQuota({ store: retail }, "products")).toBe(6);
    expect(await countQuota({ store: retail }, "outlets")).toBe(1); // gudang tidak dihitung
    const [p] = await fnb.list("products");
    expect(await retail.get("products", p.id)).toBeNull();
    await retail.remove("products", p.id);
    expect(await fnb.get("products", p.id)).not.toBeNull();
  });
  it("transaksi/bulan tidak menghitung open bill", async () => {
    const s = new MemoryStore(DEMO_FNB_ID);
    const [o] = await s.list("outlets");
    await s.insert("orders", { outlet_id: o.id, client_tx_id: "a", order_type: "takeaway", status: "paid" });
    await s.insert("orders", { outlet_id: o.id, client_tx_id: "b", order_type: "dine_in", status: "open" });
    expect(await countQuota({ store: s }, "transactionsPerMonth")).toBe(1);
  });
});

describe("MemoryStore cascade", () => {
  beforeEach(() => resetDemoDb());
  it("hapus produk ikut menghapus varian & resepnya (meniru FK cascade)", async () => {
    const s = new MemoryStore(DEMO_FNB_ID);
    const [p] = await s.list("products");
    const vs = await s.list("product_variants", { product_id: p.id });
    expect((await s.list("recipes", { variant_id: vs[0].id })).length).toBeGreaterThan(0);
    await s.remove("products", p.id);
    expect(await s.list("product_variants", { product_id: p.id })).toEqual([]);
    expect(await s.list("recipes", { variant_id: vs[0].id })).toEqual([]);
  });
});
