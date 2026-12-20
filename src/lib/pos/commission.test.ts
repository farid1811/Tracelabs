import { describe, expect, it } from "vitest";
import { commissionReport, workedMinutes } from "./commission";

const o = (cashier_id: string, total: number, status = "paid") => ({ cashier_id, status, total, tax_total: Math.round(total / 11), service_charge: 0, rounding: 0 });

describe("commissionReport", () => {
  it("komisi dari penjualan bersih tanpa pajak, hanya order lunas milik kasir", () => {
    const [kasir, staf] = commissionReport(
      [o("k", 110000), o("k", 55000), o("k", 99000, "void"), o("s", 11000)],
      [{ id: "k", name: "Kasir", commission_bps: 100 }, { id: "s", name: "Staf", commission_bps: 0 }],
    );
    expect(kasir).toMatchObject({ orders: 2, sales: 150000, commission: 1500 });
    expect(staf).toMatchObject({ orders: 1, sales: 10000, commission: 0 });
  });
  it("komisi dibulatkan ke rupiah", () => {
    const row = { cashier_id: "k", status: "paid", total: 10050, tax_total: 0, service_charge: 0, rounding: 0 };
    expect(commissionReport([row], [{ id: "k", name: "K", commission_bps: 250 }])[0].commission).toBe(251);
  });
});

describe("workedMinutes", () => {
  it("jumlah menit, termasuk yang masih aktif", () => {
    expect(workedMinutes([
      { clock_in: "2026-12-21T01:00:00Z", clock_out: "2026-12-21T09:30:00Z" },
      { clock_in: "2026-12-22T01:00:00Z", clock_out: null },
    ], "2026-12-22T02:15:00Z")).toBe(510 + 75);
  });
});
