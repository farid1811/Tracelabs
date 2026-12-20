import { describe, expect, it } from "vitest";
import { authMessage } from "./auth-message";

describe("authMessage", () => {
  it("memetakan error Supabase Auth ke Bahasa Indonesia, tanpa meneruskan teks mentah", () => {
    expect(authMessage({ code: "invalid_credentials", message: "Invalid login credentials" })).toBe("Email atau kata sandi salah.");
    expect(authMessage({ code: "email_not_confirmed", message: "Email not confirmed" })).toMatch(/belum dikonfirmasi/);
    expect(authMessage({ code: "over_email_send_rate_limit", message: "email rate limit exceeded", status: 429 })).toMatch(/Terlalu banyak percobaan/);
    expect(authMessage({ code: "email_address_invalid", message: 'Email address "x@y.test" is invalid' })).toMatch(/tidak bisa dipakai/);
    expect(authMessage({ code: "user_already_exists", message: "User already registered" })).toMatch(/sudah terdaftar/);
    expect(authMessage({ code: "weak_password", message: "Password should be at least 8 characters" })).toMatch(/terlalu lemah/);
    expect(authMessage({ code: "otp_expired", message: "Token has expired or is invalid", status: 403 })).toMatch(/Kode salah atau sudah kedaluwarsa/);
    expect(authMessage({ code: "over_email_send_rate_limit", message: "For security purposes, you can only request this after 42 seconds.", status: 429 })).toBe("Tunggu 42 detik sebelum meminta kode baru.");
    expect(authMessage({ code: "same_password", message: "New password should be different from the old password." })).toMatch(/harus berbeda/);
    expect(authMessage({ code: "unexpected_failure", message: "Error sending recovery email", status: 500 })).toMatch(/Email belum bisa dikirim/);
    expect(authMessage({ message: "Database error saving new user" })).toBe("Gagal memproses. Periksa koneksi lalu coba lagi.");
  });
});
