import { pct } from "./cart";

type SaleRow = { cashier_id: string | null; status: string; total: number; tax_total: number; service_charge: number; rounding: number };

/** Dasar komisi = penjualan bersih (setelah diskon, tanpa pajak, service, pembulatan); hanya order lunas. */
export const commissionBase = (o: SaleRow) => o.total - o.tax_total - o.service_charge - o.rounding;

export function commissionReport(orders: SaleRow[], staff: { id: string; name: string; commission_bps: number }[]) {
  return staff.map((u) => {
    const mine = orders.filter((o) => o.cashier_id === u.id && o.status === "paid");
    const sales = mine.reduce((t, o) => t + commissionBase(o), 0);
    return { id: u.id, name: u.name, orders: mine.length, sales, commission_bps: u.commission_bps, commission: pct(sales, u.commission_bps) };
  });
}

/** Durasi kerja (menit) dari log absensi; shift yang belum clock-out dihitung sampai `now`. */
export const workedMinutes = (logs: { clock_in: string; clock_out: string | null }[], now: string) =>
  logs.reduce((t, l) => t + Math.max(0, Math.round((Date.parse(l.clock_out ?? now) - Date.parse(l.clock_in)) / 60000)), 0);
