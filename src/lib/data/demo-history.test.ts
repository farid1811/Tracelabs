import { beforeEach, describe, expect, it } from "vitest";
import { countQuota } from "@/lib/entitlements/server";
import { DEMO_RETAIL_ID } from "./demo-ids";
import { seedDemoHistory } from "./demo-history";
import { MemoryStore, resetDemoDb } from "./memory";

describe("seedDemoHistory", () => {
  beforeEach(() => resetDemoDb());
  it("mengisi riwayat sekali, stok hari ini tidak berubah, kuota trial tidak termakan", async () => {
    const store = new MemoryStore(DEMO_RETAIL_ID);
    const stock = async () => (await store.list("stock_movements")).reduce((t, m) => t + m.qty, 0);
    const before = await stock();
    await seedDemoHistory(DEMO_RETAIL_ID, 10);
    const n = (await store.list("orders")).length;
    expect(n).toBeGreaterThan(30);
    expect(await stock()).toBe(before);
    await seedDemoHistory(DEMO_RETAIL_ID, 10);
    expect((await store.list("orders")).length).toBe(n);
    const [subscription] = await store.list("subscriptions");
    expect(await countQuota({ store, subscription }, "transactionsPerMonth")).toBe(0);
  });
});
