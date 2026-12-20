import { beforeEach, describe, expect, it, vi } from "vitest";

const exchange = vi.fn();
let members = 0;
vi.mock("@/lib/supabase/server", () => ({
  isSupabaseConfigured: () => true,
  supabaseServer: async () => ({
    auth: { exchangeCodeForSession: exchange },
    from: () => ({ select: async () => ({ count: members }) }),
  }),
}));
vi.mock("next/server", async (orig) => ({ ...(await orig<object>()), connection: async () => {} }));
const { GET } = await import("./route");
const go = async (qs: string) => (await GET(new Request(`https://pos.test/auth/callback${qs}`))).headers.get("location");

describe("/auth/callback: konfirmasi email Supabase", () => {
  beforeEach(() => {
    exchange.mockReset();
    members = 0;
  });

  it("akun baru tanpa bisnis → /onboarding", async () => {
    exchange.mockResolvedValue({ error: null });
    expect(await go("?code=abc")).toBe("https://pos.test/onboarding");
    expect(exchange).toHaveBeenCalledWith("abc");
  });

  it("sudah punya bisnis → /dashboard", async () => {
    exchange.mockResolvedValue({ error: null });
    members = 1;
    expect(await go("?code=abc")).toBe("https://pos.test/dashboard");
  });

  it("kode invalid/kedaluwarsa atau tanpa kode → /login dengan pesan", async () => {
    exchange.mockResolvedValue({ error: new Error("invalid") });
    expect(await go("?code=bad")).toBe("https://pos.test/login?konfirmasi=gagal");
    expect(await go("?error=access_denied")).toBe("https://pos.test/login?konfirmasi=gagal");
    expect(exchange).toHaveBeenCalledTimes(1);
  });
});
