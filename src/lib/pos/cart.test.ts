import { describe, expect, it } from "vitest";
import {
  allocate, cashPayment, computeCart, discountAmount, payLabel, pointsEarned, recipeCost, roundTo,
  shiftDifference, shiftExpectedCash, splitEven, summarizePayments, tierPrice, unitCost,
} from "./cart";

const none = { serviceBps: 0, taxBps: 0, taxInclusive: false, roundingStep: 0 };

describe("tierPrice (grosir)", () => {
  const tiers = [{ min_qty: 5, price: 75000 }, { min_qty: 20, price: 72000 }];
  it("di bawah, tepat, dan di atas tiap tier", () => {
    expect(tierPrice(78000, tiers, 4)).toBe(78000);
    expect(tierPrice(78000, tiers, 5)).toBe(75000);
    expect(tierPrice(78000, tiers, 19)).toBe(75000);
    expect(tierPrice(78000, tiers, 20)).toBe(72000);
    expect(tierPrice(78000, tiers, 100)).toBe(72000);
  });
  it("urutan tier tidak berpengaruh", () => {
    expect(tierPrice(78000, [...tiers].reverse(), 25)).toBe(72000);
  });
});

describe("diskon", () => {
  it("persen & nominal, clamp ke harga", () => {
    expect(discountAmount(50000, { type: "percent", value: 1000 })).toBe(5000);
    expect(discountAmount(50000, { type: "nominal", value: 7000 })).toBe(7000);
    expect(discountAmount(5000, { type: "nominal", value: 7000 })).toBe(5000);
    expect(discountAmount(5000, { type: "percent", value: 20000 })).toBe(5000);
    expect(discountAmount(5000, null)).toBe(0);
  });
  it("persen dibulatkan ke rupiah terdekat", () => {
    expect(discountAmount(33333, { type: "percent", value: 1000 })).toBe(3333);
  });
  it("alokasi diskon nota proporsional, jumlah tepat", () => {
    const parts = allocate(1000, [3333, 3333, 3334]);
    expect(parts.reduce((a, b) => a + b, 0)).toBe(1000);
    expect(allocate(0, [1, 2])).toEqual([0, 0]);
  });
});

describe("computeCart", () => {
  it("service 5% + PB1 10% eksklusif (contoh skill)", () => {
    const t = computeCart([{ base_price: 50000, qty: 2 }], null, { serviceBps: 500, taxBps: 1000, taxInclusive: false, roundingStep: 0 });
    expect(t).toMatchObject({ subtotal: 100000, service_charge: 5000, tax_total: 10500, total: 115500, rounding: 0 });
  });
  it("PPN 11% inklusif: pajak dipisah, total tidak berubah", () => {
    const t = computeCart([{ base_price: 111000, qty: 1 }], null, { serviceBps: 0, taxBps: 1100, taxInclusive: true, roundingStep: 0 });
    expect(t).toMatchObject({ total: 111000, tax_total: 11000, dpp: 100000 });
  });
  it("modifier ditambahkan ke harga satuan, diskon item & nota berurutan", () => {
    const t = computeCart(
      [
        { base_price: 22000, qty: 2, modifiers: [{ id: "m", name: "Extra Shot", price: 6000 }], discount: { type: "percent", value: 1000 } },
        { base_price: 10000, qty: 1 },
      ],
      { type: "nominal", value: 5000 },
      none,
    );
    expect(t.lines[0]).toMatchObject({ unit_price: 28000, gross: 56000, discount: 5600, line_total: 50400 });
    expect(t).toMatchObject({ subtotal: 60400, order_discount: 5000, discount_total: 10600, net: 55400, total: 55400 });
  });
  it("harga grosir dipakai otomatis sesuai qty", () => {
    const t = computeCart([{ base_price: 4000, qty: 24, tiers: [{ min_qty: 24, price: 3500 }] }], null, none);
    expect(t.total).toBe(84000);
  });
  it("pembulatan kasir 100 nearest & down", () => {
    const s = { serviceBps: 0, taxBps: 1000, taxInclusive: false, roundingStep: 100 };
    const t = computeCart([{ base_price: 22450, qty: 1 }], null, s); // 22450 + 2245 = 24695
    expect(t).toMatchObject({ total: 24700, rounding: 5 });
    expect(computeCart([{ base_price: 22450, qty: 1 }], null, { ...s, roundingMode: "down" })).toMatchObject({ total: 24600, rounding: -95 });
    expect(computeCart([{ base_price: 20000, qty: 1 }], null, s).rounding).toBe(0);
  });
  it("roundTo tanpa step mengembalikan nilai asli", () => {
    expect(roundTo(12345, 0)).toBe(12345);
    expect(roundTo(12345, 1000)).toBe(12000);
  });
  it("properti: semua angka selalu integer untuk input acak valid", () => {
    let seed = 7;
    const rnd = (n: number) => (seed = (seed * 9301 + 49297) % 233280) % n;
    for (let i = 0; i < 300; i++) {
      const t = computeCart(
        Array.from({ length: 1 + rnd(4) }, () => ({ base_price: rnd(200000), qty: 1 + rnd(30), discount: { type: "percent" as const, value: rnd(5000) } })),
        { type: "percent", value: rnd(3000) },
        { serviceBps: rnd(1000), taxBps: rnd(1200), taxInclusive: rnd(2) === 1, roundingStep: [0, 100, 500, 1000][rnd(4)] },
      );
      for (const v of [t.subtotal, t.service_charge, t.tax_total, t.total, t.rounding, t.dpp]) expect(Number.isInteger(v)).toBe(true);
      expect(t.total).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("pembayaran", () => {
  it("split tunai + QRIS dengan kembalian", () => {
    const r = summarizePayments(115500, [{ method: "qris", amount: 50000 }, cashPayment(100000, 65500)]);
    expect(r).toMatchObject({ paid: 115500, remaining: 0, change: 34500, complete: true });
    expect(r.rows[0].tendered).toBeNull();
  });
  it("uang pas tanpa kembalian, kurang bayar belum lunas", () => {
    expect(summarizePayments(20000, [cashPayment(20000, 20000)])).toMatchObject({ change: 0, complete: true });
    expect(summarizePayments(20000, [cashPayment(10000, 20000)])).toMatchObject({ remaining: 10000, complete: false });
  });
  it("tendered kurang dari nominal & non-tunai melebihi sisa ditolak", () => {
    expect(summarizePayments(20000, [{ method: "cash", amount: 20000, tendered: 10000 }]).errors.length).toBeGreaterThan(0);
    expect(summarizePayments(20000, [{ method: "card", amount: 25000 }]).complete).toBe(false);
  });
  it("label pembayaran: bank/penyedia + referensi", () => {
    expect(payLabel({ method: "cash" })).toBe("Tunai");
    expect(payLabel({ method: "transfer", provider: "BCA", reference: "TRX-1" })).toBe("Transfer BCA (Ref TRX-1)");
    expect(payLabel({ method: "ewallet", provider: "GoPay" })).toBe("GoPay");
    expect(payLabel({ method: "card", provider: "EDC BRI", reference: "123456" })).toBe("EDC BRI (Ref 123456)");
  });
  it("bagi rata dengan sisa ke bagian pertama", () => {
    expect(splitEven(100000, 3)).toEqual([33334, 33333, 33333]);
    expect(splitEven(90000, 3).reduce((a, b) => a + b)).toBe(90000);
  });
});

describe("HPP, shift, poin", () => {
  it("HPP resep multi bahan & prioritas HPP varian", () => {
    const recipe = [{ qty: 18, cost_per_unit: 250 }, { qty: 150, cost_per_unit: 20 }, { qty: 20, cost_per_unit: 30 }];
    expect(recipeCost(recipe)).toBe(4500 + 3000 + 600);
    expect(unitCost(0, recipe)).toBe(8100);
    expect(unitCost(5000, recipe)).toBe(5000);
  });
  it("selisih shift plus, minus, nol", () => {
    const expected = shiftExpectedCash({ opening: 200000, cashSales: 500000, cashRefunds: 20000, cashIn: 50000, cashOut: 30000 });
    expect(expected).toBe(700000);
    expect(shiftDifference(700000, expected)).toBe(0);
    expect(shiftDifference(705000, expected)).toBe(5000);
    expect(shiftDifference(690000, expected)).toBe(-10000);
  });
  it("poin: 1 per Rp 10.000", () => {
    expect(pointsEarned(115500)).toBe(11);
    expect(pointsEarned(9999)).toBe(0);
  });
});

describe("diskon tambahan nota (promo/poin)", () => {
  it("ditambahkan ke diskon nota dan di-clamp ke subtotal", () => {
    const t = computeCart([{ base_price: 50000, qty: 1 }], { type: "percent", value: 1000 }, none, 3000);
    expect(t).toMatchObject({ order_discount: 8000, total: 42000 });
    expect(computeCart([{ base_price: 5000, qty: 1 }], null, none, 9000).total).toBe(0);
  });
});
