import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEMO_RETAIL_ID } from "@/lib/data/demo-ids";
import { MemoryStore, demoDb, resetDemoDb } from "@/lib/data/memory";
import type { Session } from "@/lib/data/session";

let session: Session;
vi.mock("@/lib/data/session", () => ({ getSession: async () => session }));
vi.mock("next/server", async (orig) => ({ ...(await orig<object>()), connection: async () => {} }));
const { GET, PUT } = await import("./route");
const { GET: CATALOG } = await import("@/app/api/pos/catalog/route");

async function login(role: Session["user"]["role"]) {
  const store = new MemoryStore(DEMO_RETAIL_ID);
  const [subscription] = await store.list("subscriptions");
  session = { mode: "demo", business: demoDb().businesses.find((b) => b.id === DEMO_RETAIL_ID)!, subscription, plan: subscription.plan, store, user: { id: "u", name: "T", role, permissions: [] } };
}
const put = (body: unknown) => (PUT as (r: Request) => Promise<Response>)(new Request("http://x", { method: "PUT", body: JSON.stringify(body) }));
const get = (fn: unknown, url = "http://x") => (fn as (r: Request) => Promise<Response>)(new Request(url));

describe("/api/settings/payments", () => {
  beforeEach(async () => {
    resetDemoDb();
    await login("owner");
  });

  it("owner menyimpan metode aktif + QRIS; kasir ikut menerima lewat katalog", async () => {
    const res = await put({ methods: ["cash", "transfer"], qris_merchant: "TOKO MAJU", qris_image: null });
    expect(res.status).toBe(200);
    const cfg = await (await get(GET)).json();
    expect(cfg).toMatchObject({ methods: ["cash", "transfer"], qris_merchant: "TOKO MAJU", qris_image: null });
    const cat = await (await get(CATALOG)).json();
    expect(cat.payment.methods).toEqual(["cash", "transfer"]);
    expect(cat.payment.banks.map((b: { bank: string }) => b.bank)).toEqual(["BCA", "Mandiri"]);
  });

  it("validasi: minimal 1 metode, gambar QRIS harus data URL gambar", async () => {
    expect((await put({ methods: [] })).status).toBe(400);
    expect((await put({ methods: ["cash"], qris_image: "javascript:alert(1)" })).status).toBe(400);
    expect((await put({ methods: ["bitcoin"] })).status).toBe(400);
  });

  it("kasir tidak boleh mengubah pengaturan pembayaran", async () => {
    await login("cashier");
    expect((await put({ methods: ["cash"] })).status).toBe(403);
  });
});
