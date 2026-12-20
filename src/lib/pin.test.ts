import { describe, expect, it } from "vitest";
import { hashPin, operatorToken, verifyOperatorToken, verifyPin } from "./pin";

describe("PIN & token operator", () => {
  const h = hashPin("1111", "biz-a");
  it("PIN terikat bisnis", () => {
    expect(verifyPin("1111", "biz-a", h)).toBe(true);
    expect(verifyPin("1111", "biz-b", h)).toBe(false);
  });
  it("token tidak bisa dipalsukan dan batal bila PIN diganti", () => {
    const t = operatorToken("user-1", h);
    expect(verifyOperatorToken(t, h)).toBe(true);
    expect(verifyOperatorToken("user-1.deadbeef", h)).toBe(false);
    expect(verifyOperatorToken(t.replace("user-1", "user-2"), h)).toBe(false);
    expect(verifyOperatorToken(t, hashPin("2222", "biz-a"))).toBe(false);
  });
});
