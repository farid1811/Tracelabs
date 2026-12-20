import { describe, expect, it } from "vitest";
import { cashierAlerts, digestText, restockPlan, shoppingListText } from "./insights";

const NOW = Date.parse("2026-12-20T08:00:00Z"); // 15:00 WIB
const ago = (d: number) => new Date(NOW - d * 86_400_000).toISOString();
const o = (cashier: string, d: number, status = "paid", discount = 0, promo: string | null = null) =>
  ({ cashier_id: cashier, status, created_at: ago(d), discount_total: discount, promo_id: promo }) as Parameters<typeof cashierAlerts>[0]["orders"][number];

describe("cashierAlerts", () => {
  const names = new Map([["a", "Budi"], ["b", "Sari"]]);
  it("tandai lonjakan void & diskon manual vs kebiasaan; promo tidak dihitung", () => {
    const orders = [
      ...[0, 0, 0].map(() => o("a", 0, "void")),
      ...[0, 0, 0].map(() => o("b", 0, "paid", 5000, "promo1")),
      ...[0, 0, 0].map(() => o("b", 0, "paid", 5000)),
      ...Array.from({ length: 28 }, (_, k) => o("b", 1 + (k % 14), "paid", 5000)), // biasanya 2/hari
    ];
    const r = cashierAlerts({ orders, shifts: [], names, now: NOW });
    expect(r).toEqual([{ cashier: "Budi", text: "3 transaksi dibatalkan/refund hari ini (biasanya 0,0/hari)" }]);
  });
  it("selisih kas shift hari ini ≥ Rp 10.000", () => {
    const shifts = [{ cashier_id: "b", closed_at: ago(0), difference: -15000 }, { cashier_id: "a", closed_at: ago(0), difference: 5000 }, { cashier_id: "a", closed_at: ago(2), difference: -50000 }];
    expect(cashierAlerts({ orders: [], shifts, names, now: NOW })).toEqual([{ cashier: "Sari", text: "Kas kurang Rp 15.000 saat tutup shift" }]);
    const own = [{ cashier_id: null, closed_at: ago(0), difference: 20000 }, { cashier_id: "x", closed_at: ago(0), difference: -10000 }];
    expect(cashierAlerts({ orders: [], shifts: own, names, now: NOW }).map((a) => a.cashier)).toEqual(["Akun utama (tanpa PIN kasir)", "Karyawan yang sudah dihapus"]);
  });
});

describe("restockPlan", () => {
  const item = (id: string, stock: number, min = 5) => ({ id, name: id, unit: "pcs", stock, min_stock: min });
  const sale = (id: string, qty: number, d = 1) => ({ variant_id: id, ingredient_id: null, type: "sale" as const, qty: -qty, created_at: ago(d) });
  it("hitung habis & saran beli 14 hari; abaikan penjualan lama & non-sale", () => {
    const moves = [sale("kopi", 28), sale("kopi", 100, 20), { ...sale("kopi", 50), type: "adjust" as const }, sale("teh", 1)];
    const r = restockPlan([item("kopi", 6), item("teh", 30), item("gula", 2)], moves, NOW);
    expect(r.map((x) => [x.id, x.daysLeft, x.buy])).toEqual([["kopi", 3, 22], ["gula", null, 3]]);
    expect(shoppingListText("Warung", r)).toBe("Daftar belanja Warung\n- kopi: 22 pcs (sisa 6, habis ±3 hari)\n- gula: 3 pcs (sisa 2)");
  });
  it("stok negatif dianggap 0", () => {
    const r = restockPlan([item("x", -3, 2)], [], NOW);
    expect(r[0].buy).toBe(2);
    expect(shoppingListText("W", r)).toBe("Daftar belanja W\n- x: 2 pcs (sisa 0, sudah habis)");
  });
});

describe("digestText", () => {
  it("ringkas & sembunyikan baris kosong/terkunci", () => {
    const base = { business: "Kopi Kita", date: "2026-12-20", revenue: 1_500_000, transactions: 60, yesterdayRevenue: 1_000_000, grossProfit: null, top: [], lowStock: 0, cashDifference: null };
    expect(digestText(base)).toBe("Laporan Kopi Kita — Minggu, 20 Desember 2026\nPenjualan: Rp 1.500.000 (60 transaksi), naik 50% dari kemarin");
    const full = digestText({ ...base, grossProfit: 600_000, top: [{ name: "Es Kopi", qty: 30 }], lowStock: 2, cashDifference: -5000 });
    expect(full).toContain("Untung kotor: Rp 600.000\nTerlaris: Es Kopi (30)\nStok menipis: 2 produk\nSelisih kas shift: kurang Rp 5.000");
  });
});
