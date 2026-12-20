import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = {
  signUp: vi.fn(),
  verifyOtp: vi.fn(),
  resend: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  updateUser: vi.fn(),
  getUser: vi.fn(),
  signInWithPassword: vi.fn(),
};
vi.mock("@/lib/supabase/server", () => ({
  isSupabaseConfigured: () => true,
  supabaseServer: async () => ({ auth, from: () => ({ select: async () => ({ count: 0 }) }) }),
}));
vi.mock("next/headers", () => ({ cookies: async () => ({ delete: () => {} }) }));
vi.mock("next/server", async (orig) => ({ ...(await orig<object>()), connection: async () => {} }));
const { POST } = await import("./route");

const call = async (body: object) => {
  const res = await POST(new Request("https://pos.test/api/auth", { method: "POST", body: JSON.stringify(body) }));
  return { status: res.status, body: await res.json() };
};
const expired = { error: { code: "otp_expired", message: "Token has expired or is invalid", status: 403 } };

describe("/api/auth: verifikasi OTP pendaftaran", () => {
  beforeEach(() => Object.values(auth).forEach((f) => f.mockReset()));

  it("daftar dengan konfirmasi email aktif → minta kode, email dinormalisasi", async () => {
    auth.signUp.mockResolvedValue({ data: { session: null }, error: null });
    const r = await call({ action: "signup", name: "Sari", email: " Sari@Contoh.ID ", password: "rahasia123" });
    expect(r.body).toEqual({ ok: true, confirm: true, email: "sari@contoh.id" });
  });

  it("kode benar → sesi dibuat, lanjut ke /onboarding", async () => {
    auth.verifyOtp.mockResolvedValue({ error: null });
    const r = await call({ action: "verify", email: "sari@contoh.id", token: "123 456" });
    expect(r).toEqual({ status: 200, body: { ok: true, next: "/onboarding" } });
    expect(auth.verifyOtp).toHaveBeenCalledWith({ email: "sari@contoh.id", token: "123456", type: "signup" });
  });

  it("kode salah/kedaluwarsa → 400 pesan Indonesia", async () => {
    auth.verifyOtp.mockResolvedValue(expired);
    const r = await call({ action: "verify", email: "sari@contoh.id", token: "000000" });
    expect(r.status).toBe(400);
    expect(r.body.message).toMatch(/Kode salah atau sudah kedaluwarsa/);
  });

  it("format kode bukan 6 digit ditolak sebelum ke Supabase", async () => {
    const r = await call({ action: "verify", email: "sari@contoh.id", token: "12ab5" });
    expect(r.status).toBe(400);
    expect(r.body.issues[0].message).toBe("Kode harus 6 digit angka");
    expect(auth.verifyOtp).not.toHaveBeenCalled();
  });

  it("kirim ulang kode pendaftaran; terlalu cepat → pesan tunggu", async () => {
    auth.resend.mockResolvedValue({ error: null });
    expect((await call({ action: "resend", email: "sari@contoh.id" })).body).toEqual({ ok: true });
    expect(auth.resend).toHaveBeenCalledWith(expect.objectContaining({ type: "signup", email: "sari@contoh.id" }));
    auth.resend.mockResolvedValue({ error: { code: "over_email_send_rate_limit", message: "For security purposes, you can only request this after 37 seconds.", status: 429 } });
    expect((await call({ action: "resend", email: "sari@contoh.id" })).body.message).toBe("Tunggu 37 detik sebelum meminta kode baru.");
  });

  it("login dengan email belum diverifikasi → kode EMAIL_NOT_CONFIRMED untuk membuka langkah OTP", async () => {
    auth.signInWithPassword.mockResolvedValue({ error: { code: "email_not_confirmed", message: "Email not confirmed" } });
    const r = await call({ action: "login", email: "sari@contoh.id", password: "rahasia123" });
    expect(r.body.code).toBe("EMAIL_NOT_CONFIRMED");
  });
});

describe("/api/auth: lupa kata sandi", () => {
  beforeEach(() => Object.values(auth).forEach((f) => f.mockReset()));

  it("minta kode reset → email reset dikirim", async () => {
    auth.resetPasswordForEmail.mockResolvedValue({ data: {}, error: null });
    expect((await call({ action: "reset_request", email: "Sari@Contoh.id" })).body).toEqual({ ok: true });
    expect(auth.resetPasswordForEmail).toHaveBeenCalledWith("sari@contoh.id");
  });

  it("kode benar + sandi baru → verifikasi recovery lalu ganti sandi", async () => {
    auth.getUser.mockResolvedValue({ data: { user: null } });
    auth.verifyOtp.mockResolvedValue({ error: null });
    auth.updateUser.mockResolvedValue({ error: null });
    const r = await call({ action: "reset_confirm", email: "sari@contoh.id", token: "654321", password: "sandiBaru99" });
    expect(r.body).toEqual({ ok: true, next: "/onboarding" });
    expect(auth.verifyOtp).toHaveBeenCalledWith({ email: "sari@contoh.id", token: "654321", type: "recovery" });
    expect(auth.updateUser).toHaveBeenCalledWith({ password: "sandiBaru99" });
  });

  it("kode salah → sandi tidak diganti", async () => {
    auth.getUser.mockResolvedValue({ data: { user: null } });
    auth.verifyOtp.mockResolvedValue(expired);
    const r = await call({ action: "reset_confirm", email: "sari@contoh.id", token: "111111", password: "sandiBaru99" });
    expect(r.status).toBe(400);
    expect(auth.updateUser).not.toHaveBeenCalled();
  });

  it("sandi ditolak setelah kode terpakai → coba lagi tanpa kode baru (sesi pemulihan masih aktif)", async () => {
    auth.getUser.mockResolvedValue({ data: { user: { email: "sari@contoh.id" } } });
    auth.updateUser.mockResolvedValue({ error: null });
    const r = await call({ action: "reset_confirm", email: "sari@contoh.id", token: "654321", password: "sandiLain123" });
    expect(r.body.ok).toBe(true);
    expect(auth.verifyOtp).not.toHaveBeenCalled();
  });

  it("sandi baru < 8 karakter ditolak", async () => {
    const r = await call({ action: "reset_confirm", email: "sari@contoh.id", token: "654321", password: "pendek" });
    expect(r.body.issues[0].message).toBe("Kata sandi minimal 8 karakter");
    expect(auth.verifyOtp).not.toHaveBeenCalled();
  });
});
