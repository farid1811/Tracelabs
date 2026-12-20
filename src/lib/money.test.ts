import { describe, expect, it } from "vitest";
import { formatBps, formatRupiah } from "./money";

describe("formatRupiah", () => {
  it("format ribuan dengan titik", () => {
    expect(formatRupiah(25000)).toBe("Rp 25.000");
    expect(formatRupiah(1250000)).toBe("Rp 1.250.000");
    expect(formatRupiah(0)).toBe("Rp 0");
  });
  it("negatif diberi tanda minus di depan", () => {
    expect(formatRupiah(-5000)).toBe("-Rp 5.000");
  });
  it("membulatkan input non-integer", () => {
    expect(formatRupiah(999.6)).toBe("Rp 1.000");
  });
});

describe("formatBps", () => {
  it("bps ke persen", () => {
    expect(formatBps(1000)).toBe("10%");
    expect(formatBps(500)).toBe("5%");
  });
});
