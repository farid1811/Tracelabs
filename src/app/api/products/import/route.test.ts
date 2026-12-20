import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEMO_RETAIL_ID } from "@/lib/data/demo-ids";
import { MemoryStore, demoDb, resetDemoDb } from "@/lib/data/memory";
import type { Session } from "@/lib/data/session";

let session: Session;
vi.mock("@/lib/data/session", () => ({ getSession: async () => session }));
vi.mock("next/server", async (orig) => ({ ...(await orig<object>()), connection: async () => {} }));
const { POST } = await import("./route");

async function login(role: Session["user"]["role"], plan?: Session["plan"]) {
  const store = new MemoryStore(DEMO_RETAIL_ID);
  const [subscription] = await store.list("subscriptions");
  session = { mode: "demo", business: demoDb().businesses.find((b) => b.id === DEMO_RETAIL_ID)!, subscription, plan: plan ?? subscription.plan, store, user: { id: "u", name: "T", role, permissions: [] } };
}
const post = (body: unknown) => (POST as (r: Request) => Promise<Response>)(new Request("http://x", { method: "POST", body: JSON.stringify(body) }));

describe("/api/products/import", () => {
  beforeEach(async () => {
    resetDemoDb();
    await login("owner");
  });

  it("membuat produk + kategori baru, melewati nama yang sudah ada", async () => {
    const res = await post({ rows: [
      { name: "Kecap Manis 600ml", category: "Bumbu", price: 21000, cost: 18000, barcode: "8991001000095" },
      { name: "Saus Sambal", category: "bumbu", price: 12000 },
      { name: "beras premium 5kg", price: 1 },
    ] });
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ created: 2, skipped: ["beras premium 5kg"] });
    const cats = (await session.store.list("categories")).filter((c) => c.name === "Bumbu");
    expect(cats).toHaveLength(1);
    const p = (await session.store.list("products")).find((x) => x.name === "Kecap Manis 600ml")!;
    expect(p.category_id).toBe(cats[0].id);
    const [v] = await session.store.list("product_variants", { product_id: p.id });
    expect(v).toMatchObject({ price: 21000, cost: 18000, barcode: "8991001000095" });
  });

  it("kuota Trial berhenti di batas produk, kasir ditolak, data salah 400", async () => {
    await login("owner", "trial");
    const have = (await session.store.list("products")).length;
    const rows = Array.from({ length: 60 }, (_, i) => ({ name: `Produk ${i}`, price: 1000 }));
    const res = await post({ rows });
    const out = await res.json();
    expect(out.created).toBe(50 - have);
    expect(out.stopped).toBeTruthy();
    await login("cashier");
    expect((await post({ rows: [{ name: "X", price: 1 }] })).status).toBe(403);
    await login("owner");
    expect((await post({ rows: [{ name: "", price: -1 }] })).status).toBe(400);
  });
});
