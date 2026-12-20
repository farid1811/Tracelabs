import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEMO_FNB_ID } from "@/lib/data/demo-ids";
import { seedDemoHistory } from "@/lib/data/demo-history";
import { MemoryStore, demoDb, resetDemoDb } from "@/lib/data/memory";
import type { Session } from "@/lib/data/session";
import type { Plan } from "@/lib/entitlements/plans";

let session: Session;
vi.mock("@/lib/data/session", () => ({ getSession: async () => session }));
vi.mock("next/server", async (orig) => ({ ...(await orig<object>()), connection: async () => {} }));
const { GET } = await import("./route");
const { GET: EXPORT } = await import("./export/route");

async function login(plan: Plan, role: Session["user"]["role"] = "owner") {
  const store = new MemoryStore(DEMO_FNB_ID);
  const [sub] = await store.list("subscriptions");
  const subscription = await store.update("subscriptions", sub.id, { plan });
  session = { mode: "demo", business: demoDb().businesses.find((b) => b.id === DEMO_FNB_ID)!, subscription, plan, store, user: { id: "u", name: "T", role, permissions: [] } };
}
const call = (fn: typeof GET, qs: string) => (fn as (r: Request, c: unknown) => Promise<Response>)(new Request(`http://x/?${qs}`), {});
const day = (n: number) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date(Date.now() - n * 86_400_000));
const range = `from=${day(10)}&to=${day(0)}`;

describe("API laporan & export: gating paket di server", () => {
  beforeEach(async () => {
    resetDemoDb();
    await seedDemoHistory(DEMO_FNB_ID, 10);
  });

  it("trial: hanya 1 hari, tanpa laba; enterprise: rentang penuh, laba bersih, per outlet & konsolidasi", async () => {
    await login("trial");
    const t = await (await call(GET, range)).json();
    expect(t).toMatchObject({ from: day(0), grossProfit: null, netProfit: null, byOutlet: [] });
    await login("growing");
    const g = await (await call(GET, range)).json();
    expect(g.netProfit).toBe(g.grossProfit - g.opex);
    expect(g.outletId).not.toBeNull(); // tanpa konsolidasi → per outlet
    expect(g.byOutlet.length).toBe(2);
    await login("enterprise");
    const e = await (await call(GET, range)).json();
    expect(e.outletId).toBeNull();
    expect(e.revenue).toBe(e.byOutlet.reduce((t: number, o: { revenue: number }) => t + o.revenue, 0));
    expect(e.transactions).toBeGreaterThan(20);
  });

  it("export: CSV butuh UMKM, Excel butuh Growing; kasir tidak boleh", async () => {
    await login("trial");
    expect((await call(EXPORT, `format=csv&${range}`)).status).toBe(403);
    await login("umkm");
    const csv = await call(EXPORT, `format=csv&${range}`);
    expect(csv.status).toBe(200);
    expect((await csv.text()).split("\r\n")[0]).toContain("Waktu,No,Outlet,Total");
    expect((await call(EXPORT, `format=xls&${range}`)).status).toBe(403);
    await login("growing");
    const xls = await call(EXPORT, `format=xls&${range}`);
    expect(await xls.text()).toContain('ss:Name="Ringkasan"');
    expect((await call(GET, "from=2026-13-01&to=x")).status).toBe(400);
    await login("enterprise", "cashier");
    expect((await call(EXPORT, `format=csv&${range}`)).status).toBe(403);
  });
});
