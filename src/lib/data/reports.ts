import { z } from "zod";
import { hasFeature, type Feature } from "@/lib/entitlements/plans";
import { METHOD_LABEL } from "@/lib/pos/cart";
import { aggregate, wibDate, type Report } from "@/lib/reports/aggregate";
import type { Session } from "./session";

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal YYYY-MM-DD");
export const reportQuery = z.object({ from: day, to: day, outlet: z.string().nullish() })
  .refine((q) => q.from <= q.to, "Tanggal awal harus sebelum tanggal akhir.")
  .refine((q) => Date.parse(q.to) - Date.parse(q.from) <= 366 * 86_400_000, "Rentang maksimal 1 tahun.");

export type ReportResponse = Omit<Report, "cogs" | "grossProfit" | "netSales" | "opex" | "netProfit"> & {
  cogs: number | null; grossProfit: number | null; netSales: number | null; opex: number | null; netProfit: number | null;
  from: string; to: string; outletId: string | null;
  outlets: { id: string; name: string }[];
  shifts: { count: number; difference: number; short: number; over: number } | null;
  locked: Feature[];
};

/** Laporan dengan gating paket di server: angka yang tidak termasuk paket tidak dikirim sama sekali. */
export async function loadReport(s: Session, raw: unknown) {
  const q = reportQuery.parse(raw);
  const has = (f: Feature) => hasFeature(s.plan, f);
  const locked = (["report_gross_profit", "report_pnl", "report_multi_outlet", "report_consolidated"] as const).filter((f) => !has(f));
  // trial: hanya laporan harian (hari terakhir rentang, biasanya hari ini)
  const { to } = q;
  const from = has("report_gross_profit") ? q.from : q.to;
  const outlets = (await s.store.list("outlets")).filter((o) => !o.is_warehouse);
  // tanpa konsolidasi, ringkasan selalu per outlet (default outlet pertama)
  const outletId = outlets.find((o) => o.id === q.outlet)?.id ?? (has("report_consolidated") || outlets.length <= 1 ? null : outlets[0]?.id ?? null);

  const [orders, items, payments, cash, shifts] = await Promise.all([
    s.store.list("orders"), s.store.list("order_items"), s.store.list("order_payments"), s.store.list("cash_movements"), s.store.list("shifts"),
  ]);
  const base = { orders, items, payments, cash, from, to };
  const r = aggregate({ ...base, outletId });
  const byOutlet = has("report_multi_outlet") ? aggregate(base).byOutlet : [];
  const closed = shifts.filter((x) => x.closed_at && wibDate(x.closed_at) >= from && wibDate(x.closed_at) <= to && (!outletId || x.outlet_id === outletId));
  const res: ReportResponse = {
    ...r,
    byOutlet,
    cogs: has("report_gross_profit") ? r.cogs : null,
    netSales: has("report_gross_profit") ? r.netSales : null,
    grossProfit: has("report_gross_profit") ? r.grossProfit : null,
    opex: has("report_pnl") ? r.opex : null,
    netProfit: has("report_pnl") ? r.netProfit : null,
    from, to, outletId,
    outlets: outlets.map((o) => ({ id: o.id, name: o.name })),
    shifts: has("shift") ? {
      count: closed.length,
      difference: closed.reduce((t, x) => t + (x.difference ?? 0), 0),
      short: closed.filter((x) => (x.difference ?? 0) < 0).length,
      over: closed.filter((x) => (x.difference ?? 0) > 0).length,
    } : null,
    locked,
  };
  return { report: res, orders: orders.filter((o) => o.status === "paid" && wibDate(o.created_at) >= from && wibDate(o.created_at) <= to && (!outletId || o.outlet_id === outletId)), payments };
}

/** Baris tabel untuk export (CSV/Excel). Kolom laba hanya bila paket mengizinkan. */
export function exportSheets({ report: r, orders, payments }: Awaited<ReturnType<typeof loadReport>>) {
  const outletName = new Map(r.outlets.map((o) => [o.id, o.name]));
  const profit = r.grossProfit !== null;
  const summary: (string | number)[][] = [
    ["Periode", `${r.from} s/d ${r.to}`],
    ["Outlet", r.outletId ? outletName.get(r.outletId) ?? "" : "Semua outlet"],
    ["Omzet", r.revenue], ["Transaksi", r.transactions], ["Rata-rata transaksi", r.avgTicket], ["Diskon", r.discount], ["Pajak", r.tax], ["Service charge", r.serviceCharge],
    ...(profit ? [["Penjualan bersih", r.netSales!], ["HPP", r.cogs!], ["Laba kotor", r.grossProfit!]] : []),
    ...(r.netProfit !== null ? [["Beban operasional (kas keluar)", r.opex!], ["Laba bersih", r.netProfit]] : []),
  ];
  const tx: (string | number)[][] = [
    ["Waktu", "No", "Outlet", "Total", "Diskon", "Pajak", "Service", ...(profit ? ["HPP"] : []), "Metode"],
    ...orders.sort((a, b) => a.created_at.localeCompare(b.created_at)).map((o) => [
      new Date(o.created_at).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" }), o.client_tx_id.slice(0, 8).toUpperCase(), outletName.get(o.outlet_id) ?? "",
      o.total, o.discount_total, o.tax_total, o.service_charge, ...(profit ? [o.cogs] : []),
      payments.filter((p) => p.order_id === o.id).map((p) => METHOD_LABEL[p.method] ?? p.method).join(" + "),
    ]),
  ];
  return [
    { name: "Ringkasan", rows: summary },
    { name: "Harian", rows: [["Tanggal", "Omzet", "Transaksi"], ...r.byDay.map((d) => [d.date, d.revenue, d.transactions])] },
    { name: "Transaksi", rows: tx },
    { name: "Produk", rows: [["Produk", "Qty", "Penjualan"], ...r.topItems.map((i) => [i.name, i.qty, i.revenue])] },
    ...(r.byOutlet.length ? [{ name: "Per Outlet", rows: [["Outlet", "Omzet", "Transaksi", ...(profit ? ["Laba kotor"] : [])], ...r.byOutlet.map((o) => [outletName.get(o.outlet_id) ?? "", o.revenue, o.transactions, ...(profit ? [o.grossProfit] : [])])] }] : []),
  ];
}
