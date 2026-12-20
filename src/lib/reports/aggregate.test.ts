import { describe, expect, it } from "vitest";
import { aggregate, toCsv, toSpreadsheetML, wibDate } from "./aggregate";

const order = (id: string, outlet_id: string, created_at: string, total: number, over = {}) => ({
  id, outlet_id, status: "paid", created_at, total, tax_total: Math.round(total / 11), service_charge: 0, rounding: 0, discount_total: 0, cogs: Math.round(total / 2), ...over,
});

describe("aggregate", () => {
  const orders = [
    order("a", "o1", "2026-12-20T02:00:00Z", 110000),
    order("b", "o1", "2026-12-20T16:30:00Z", 55000), // 23:30 WIB → masih 20 Des
    order("c", "o2", "2026-12-20T17:30:00Z", 22000), // 00:30 WIB 21 Des
    order("d", "o1", "2026-12-20T03:00:00Z", 99000, { status: "void" }),
  ];
  const items = [
    { order_id: "a", name: "Kopi", qty: 3, line_total: 66000 }, { order_id: "b", name: "Roti", qty: 1, line_total: 50000 },
    { order_id: "c", name: "Kopi", qty: 1, line_total: 22000 }, { order_id: "d", name: "Roti", qty: 9, line_total: 0 },
  ];
  const payments = [{ order_id: "a", method: "cash", amount: 110000 }, { order_id: "b", method: "qris", amount: 55000 }, { order_id: "c", method: "cash", amount: 22000 }, { order_id: "d", method: "cash", amount: 99000 }];
  const cash = [{ outlet_id: "o1", type: "out" as const, amount: 15000, created_at: "2026-12-20T05:00:00Z" }, { outlet_id: "o1", type: "in" as const, amount: 99999, created_at: "2026-12-20T05:00:00Z" }];

  it("angka cocok dengan transaksi; void tidak dihitung; tanggal per WIB", () => {
    const r = aggregate({ orders, items, payments, cash, from: "2026-12-20", to: "2026-12-21" });
    expect(r).toMatchObject({ revenue: 187000, transactions: 3, avgTicket: 62333, tax: 17000, netSales: 170000, cogs: 93500, grossProfit: 76500, opex: 15000, netProfit: 61500 });
    expect(r.byDay).toEqual([{ date: "2026-12-20", revenue: 165000, transactions: 2 }, { date: "2026-12-21", revenue: 22000, transactions: 1 }]);
    expect(r.byPayment).toEqual([{ method: "cash", amount: 132000 }, { method: "qris", amount: 55000 }]);
    expect(r.topItems[0]).toEqual({ name: "Kopi", qty: 4, revenue: 88000 });
    expect(r.byOutlet.map((o) => [o.outlet_id, o.transactions])).toEqual([["o1", 2], ["o2", 1]]);
    expect(r.byOutlet.reduce((t, o) => t + o.revenue, 0)).toBe(r.revenue); // konsolidasi = Σ cabang
  });
  it("filter outlet & rentang", () => {
    const r = aggregate({ orders, items, payments, cash, from: "2026-12-21", to: "2026-12-21", outletId: "o2" });
    expect(r).toMatchObject({ revenue: 22000, transactions: 1, opex: 0 });
  });
  it("wibDate", () => expect(wibDate("2026-12-31T17:00:00Z")).toBe("2027-01-01"));
});

describe("export", () => {
  it("CSV meng-escape koma/kutip dan menetralkan formula", () => {
    expect(toCsv([["Nama", "Total"], ['Kopi "Senja", Kemang', 25000], ["=HYPERLINK(1)", -500]])).toBe('Nama,Total\r\n"Kopi ""Senja"", Kemang",25000\r\n\'=HYPERLINK(1),-500');
  });
  it("SpreadsheetML: angka bertipe Number, teks di-escape", () => {
    const x = toSpreadsheetML([{ name: "Penjualan", rows: [["A&B", 1000]] }]);
    expect(x).toContain('<Data ss:Type="String">A&amp;B</Data>');
    expect(x).toContain('<Data ss:Type="Number">1000</Data>');
  });
});
