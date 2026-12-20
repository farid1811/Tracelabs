import { describe, expect, it } from "vitest";
import { otpCode, secondsLeft } from "./otp";

describe("otp", () => {
  it("kode 6 digit, spasi hasil salin dibuang", () => {
    expect(otpCode.parse("123456")).toBe("123456");
    expect(otpCode.parse(" 123 456 ")).toBe("123456");
    expect(otpCode.safeParse("12345").success).toBe(false);
    expect(otpCode.safeParse("1234567").success).toBe(false);
    expect(otpCode.safeParse("12a456").success).toBe(false);
  });

  it("sisa cooldown kirim ulang dibulatkan ke atas, tidak pernah negatif", () => {
    expect(secondsLeft(60_000, 0)).toBe(60);
    expect(secondsLeft(60_000, 59_001)).toBe(1);
    expect(secondsLeft(60_000, 60_000)).toBe(0);
    expect(secondsLeft(60_000, 90_000)).toBe(0);
  });
});
