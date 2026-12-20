import { describe, expect, it } from "vitest";
import type { Promo } from "@/lib/data/types";
import { evaluatePromos, pointsDiscount, wibClock } from "./promo";

const promo = (over: Partial<Promo>): Promo => ({
  id: crypto.randomUUID(), business_id: "b", created_at: "", name: "P", type: "percent", code: null, rules: {}, used_count: 0,
  starts_at: null, ends_at: null, is_active: true, ...over,
});
// 2026-12-21 (Senin) 07:30 UTC = 14:30 WIB
const MON_1430 = "2026-12-21T07:30:00.000Z";
const lines = [{ variant_id: "kopi", qty: 1, line_total: 22000 }, { variant_id: "roti", qty: 1, line_total: 25000 }];

describe("wibClock", () => {
  it("jam & hari di WIB", () => expect(wibClock(MON_1430)).toEqual({ hour: 14, day: 1 }));
});

describe("evaluatePromos", () => {
  it("happy hour aktif hanya di jamnya (WIB) dan harinya", () => {
    const hh = promo({ name: "HH", type: "happy_hour", rules: { bps: 1500, start_hour: 14, end_hour: 16 } });
    expect(evaluatePromos([hh], lines, 47000, null, MON_1430)).toMatchObject({ amount: 7050, label: "HH" });
    expect(evaluatePromos([hh], lines, 47000, null, "2026-12-21T10:00:00.000Z").amount).toBe(0); // 17:00 WIB
    const weekend = promo({ type: "happy_hour", rules: { bps: 1500, start_hour: 14, end_hour: 16, days: [0, 6] } });
    expect(evaluatePromos([weekend], lines, 47000, null, MON_1430).amount).toBe(0);
  });
  it("voucher: kode wajib cocok, min belanja, kuota, periode", () => {
    const v = promo({ name: "HEMAT10", code: "HEMAT10", rules: { bps: 1000, min_subtotal: 50000, quota: 2 } });
    expect(evaluatePromos([v], lines, 60000, null, MON_1430).amount).toBe(0);
    expect(evaluatePromos([v], lines, 60000, "hemat10", MON_1430)).toMatchObject({ amount: 6000, promoId: v.id, error: null });
    expect(evaluatePromos([v], lines, 40000, "HEMAT10", MON_1430).error).toContain("minimal");
    expect(evaluatePromos([{ ...v, used_count: 2 }], lines, 60000, "HEMAT10", MON_1430).error).toContain("kuota");
    expect(evaluatePromos([{ ...v, ends_at: "2026-12-01T00:00:00Z" }], lines, 60000, "HEMAT10", MON_1430).amount).toBe(0);
    expect(evaluatePromos([v], lines, 60000, "SALAH", MON_1430).error).toContain("tidak ditemukan");
  });
  it("bundling: semua item paket harus ada, diskon dari baris paket", () => {
    const b = promo({ type: "bundle", rules: { amount: 5000, variant_ids: ["kopi", "roti"] } });
    expect(evaluatePromos([b], lines, 47000, null, MON_1430).amount).toBe(5000);
    expect(evaluatePromos([b], lines.slice(0, 1), 22000, null, MON_1430).amount).toBe(0);
  });
  it("promo terbaik dipilih, tidak ditumpuk; nominal dibatasi subtotal", () => {
    const a = promo({ rules: { amount: 3000 } });
    const c = promo({ rules: { bps: 1000 } });
    expect(evaluatePromos([a, c], lines, 47000, null, MON_1430).amount).toBe(4700);
    expect(evaluatePromos([promo({ rules: { amount: 99999 } })], lines, 47000, null, MON_1430).amount).toBe(47000);
    expect(evaluatePromos([promo({ is_active: false, rules: { amount: 1000 } })], lines, 47000, null, MON_1430).amount).toBe(0);
  });
});

describe("pointsDiscount", () => {
  it("dibatasi saldo & sisa tagihan, 1 poin = Rp 100", () => {
    expect(pointsDiscount(50, 42, 100000)).toEqual({ points: 42, amount: 4200 });
    expect(pointsDiscount(50, 500, 1250)).toEqual({ points: 12, amount: 1200 });
    expect(pointsDiscount(-5, 10, 10000).points).toBe(0);
  });
});

describe("extraDiscount", () => {
  it("promo dulu, lalu poin dari sisa", async () => {
    const { extraDiscount } = await import("./promo");
    const r = extraDiscount({ promos: [promo({ rules: { amount: 45000 } })], lines, net: 47000, code: null, pointsRequested: 100, pointsAvailable: 100, at: MON_1430 });
    expect(r).toMatchObject({ amount: 47000, points: 20, pointsAmount: 2000 });
  });
});
