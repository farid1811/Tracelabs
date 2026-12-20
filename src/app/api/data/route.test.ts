import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryStore, demoDb, resetDemoDb } from "@/lib/data/memory";
import { DEMO_RETAIL_ID } from "@/lib/data/demo-seed";
import type { Session } from "@/lib/data/session";
import type { Plan } from "@/lib/entitlements/plans";

let session: Session;
vi.mock("@/lib/data/session", () => ({ getSession: async () => session }));
vi.mock("next/server", async (orig) => ({ ...(await orig<object>()), connection: async () => {} }));
const { GET, POST } = await import("./[table]/route");
const { PATCH } = await import("./[table]/[id]/route");

async function login(plan: Plan, role: Session["user"]["role"] = "owner") {
  const store = new MemoryStore(DEMO_RETAIL_ID);
  const [sub] = await store.list("subscriptions");
  const subscription = await store.update("subscriptions", sub.id, { plan });
  session = {
    mode: "demo",
    business: demoDb().businesses.find((b) => b.id === DEMO_RETAIL_ID)!,
    subscription,
    plan,
    store,
    user: { id: "u", name: "Tester", role, permissions: [] },
  };
}

const call = (fn: typeof POST, table: string, body?: unknown, id?: string) =>
  (fn as (r: Request, c: unknown) => Promise<Response>)(
    new Request("http://x", { method: "POST", body: body ? JSON.stringify(body) : undefined }),
    { params: Promise.resolve({ table, id }) },
  );

describe("API /api/data feature gating", () => {
  beforeEach(() => resetDemoDb());

  it("fitur di luar paket → 403 PLAN_UPGRADE_REQUIRED + paket minimum", async () => {
    await login("umkm");
    const res = await call(POST, "promos", { name: "X", type: "percent", rules: { bps: 1000 } });
    expect(res.status).toBe(403);
    expect(await res.json()).toMatchObject({ code: "PLAN_UPGRADE_REQUIRED", feature: "promo", requiredPlan: "growing" });
  });

  it("baca data fitur terkunci juga ditolak di server", async () => {
    await login("trial");
    expect((await call(GET, "customers")).status).toBe(403);
  });

  it("kuota produk trial: produk ke-51 ditolak", async () => {
    await login("trial");
    for (let i = 6; i < 50; i++) await session.store.insert("products", { name: `P${i}` });
    const res = await call(POST, "products", { name: "Produk 51", price: 1000 });
    expect(res.status).toBe(403);
    expect(await res.json()).toMatchObject({ quota: "products", limit: 50, requiredPlan: "umkm" });
  });

  it("produk baru membuat varian default; validasi Zod menolak harga desimal", async () => {
    await login("umkm");
    expect((await call(POST, "products", { name: "Sabun", price: 1500.5 })).status).toBe(400);
    const res = await call(POST, "products", { name: "Sabun", price: 4500, barcode: "123" });
    expect(res.status).toBe(201);
    const p = await res.json();
    const [v] = await session.store.list("product_variants", { product_id: p.id });
    expect(v).toMatchObject({ name: "Reguler", price: 4500, barcode: "123" });
  });

  it("ubah harga tercatat di audit log", async () => {
    await login("enterprise");
    const [v] = await session.store.list("product_variants");
    const res = await call(PATCH as typeof POST, "product_variants", { price: v.price + 1000 }, v.id);
    expect(res.status).toBe(200);
    const logs = await session.store.list("audit_logs");
    expect(logs[0]).toMatchObject({ action: "price_change", entity_id: v.id });
  });

  it("kasir tidak boleh mutasi katalog", async () => {
    await login("enterprise", "cashier");
    expect((await call(POST, "categories", { name: "X" })).status).toBe(403);
  });

  it("trial kedaluwarsa → semua mutasi ditolak", async () => {
    await login("trial");
    session.subscription.trial_ends_at = "2000-01-01T00:00:00Z";
    const res = await call(POST, "categories", { name: "X" });
    expect((await res.json()).reason).toBe("trial_expired");
  });
});

describe("API /api/data role & custom role", () => {
  beforeEach(() => resetDemoDb());

  it("manajer tidak bisa membuat akun pemilik; kasir tidak bisa kelola karyawan", async () => {
    await login("enterprise", "manager");
    expect((await call(POST, "users_roles", { name: "X", role: "owner" })).status).toBe(403);
    expect((await call(POST, "users_roles", { name: "Kasir Baru", role: "cashier", pin: "4321" })).status).toBe(201);
    await login("enterprise", "cashier");
    expect((await call(POST, "users_roles", { name: "Y", role: "cashier" })).status).toBe(403);
  });

  it("custom role: izin divalidasi & butuh paket enterprise; izin dipakai di server", async () => {
    await login("growing");
    expect((await call(POST, "users_roles", { name: "Z", role: "custom", permissions: ["pos"] })).status).toBe(403);
    await login("enterprise");
    expect((await call(POST, "users_roles", { name: "Z", role: "custom", permissions: ["hack"] })).status).toBe(400);
    expect((await call(POST, "users_roles", { name: "Z", role: "custom", permissions: ["inventory"] })).status).toBe(201);
    session.user = { id: "z", name: "Z", role: "custom", permissions: ["inventory"] };
    expect((await call(POST, "purchase_orders", { outlet_id: (await session.store.list("outlets"))[0].id, supplier: "S", items: [] })).status).not.toBe(403);
    expect((await call(POST, "promos", { name: "X", type: "percent", rules: { bps: 1000 } })).status).toBe(403);
  });
});
