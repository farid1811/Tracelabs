import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/server", () => ({ connection: async () => {} }));
import { buildDummyPayload, getAdmin } from "./admin";

vi.mock("./supabase/server", () => ({
  isSupabaseConfigured: () => true,
  supabaseServer: async () => ({ auth: { getUser: async () => ({ data: { user: { email: "Boss@Contoh.id" } } }) } }),
}));

afterEach(() => vi.unstubAllEnvs());

describe("admin", () => {
  it("hanya email di SUPER_ADMIN_EMAILS (tanpa beda huruf besar/kecil)", async () => {
    vi.stubEnv("SUPER_ADMIN_EMAILS", "lain@contoh.id, boss@contoh.id");
    expect((await getAdmin())?.email).toBe("boss@contoh.id");
    vi.stubEnv("SUPER_ADMIN_EMAILS", "lain@contoh.id");
    expect(await getAdmin()).toBeNull();
    vi.stubEnv("SUPER_ADMIN_EMAILS", "");
    expect(await getAdmin()).toBeNull();
  });

  it("payload dummy: 2 bisnis, pemilik terhubung ke akun, riwayat 14 hari, sandi kuat", async () => {
    const p = await buildDummyPayload();
    expect(p.accounts.map((a) => a.email)).toEqual(["demo-fnb@tracelabs.test", "demo-retail@tracelabs.test"]);
    expect(p.accounts.every((a) => a.password.length >= 12)).toBe(true);
    expect(p.rows.businesses.map((b) => b.owner_id)).toEqual(p.accounts.map((a) => a.id));
    const owners = p.rows.users_roles!.filter((r) => r.role === "owner");
    expect(owners.map((r) => r.user_id).sort()).toEqual(p.accounts.map((a) => a.id).sort());
    expect(p.rows.orders!.length).toBeGreaterThan(20);
    const days = new Set(p.rows.orders!.map((o) => o.created_at.slice(0, 10)));
    expect(days.size).toBeLessThanOrEqual(15);
    expect(p.rows.bank_accounts!.length).toBe(4);
    const ids = new Set(p.rows.businesses.map((b) => b.id));
    for (const rows of Object.values(p.rows)) for (const r of rows as { business_id?: string; id: string }[]) expect(ids.has(r.business_id ?? r.id)).toBe(true);
  });
});
