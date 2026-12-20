import { hasFeature } from "@/lib/entitlements/plans";
import { netSales, wibDate } from "@/lib/reports/aggregate";
import { cashierAlerts, type Digest } from "./insights";
import { stockLevels } from "./inventory";
import type { Session } from "./session";

/** Perubahan persen terhadap kemarin; null bila kemarin kosong (tidak bisa dibandingkan). */
export function trend(now: number, before: number): number | null {
  return before ? Math.round(((now - before) / before) * 100) : null;
}

/** Angka ringkas beranda: hari ini vs kemarin (WIB), stok menipis, checklist mulai cepat. */
export async function dashboardSummary(s: Session) {
  const today = wibDate(new Date().toISOString());
  const yesterday = wibDate(new Date(Date.now() - 86_400_000).toISOString());
  // shortcut: memuat semua order & item lalu filter di memori; ganti ke query per tanggal bila data > ~50 rb baris.
  const [orders, products, banks, settings, outlets, shifts, staff, items] = await Promise.all([
    s.store.list("orders"), s.store.list("products"), s.store.list("bank_accounts"), s.store.list("payment_settings"), s.store.list("outlets"), s.store.list("shifts"),
    s.store.list("users_roles"), s.store.list("order_items"),
  ]);
  const day = (d: string) => {
    const xs = orders.filter((o) => o.status === "paid" && wibDate(o.created_at) === d);
    const revenue = xs.reduce((t, o) => t + o.total, 0);
    return { revenue, count: xs.length, avg: xs.length ? Math.round(revenue / xs.length) : 0 };
  };
  const t = day(today);
  const y = day(yesterday);
  const paidToday = orders.filter((o) => o.status === "paid" && wibDate(o.created_at) === today);
  const ids = new Set(paidToday.map((o) => o.id));
  const qty = new Map<string, number>();
  for (const i of items) if (ids.has(i.order_id)) qty.set(i.name, (qty.get(i.name) ?? 0) + i.qty);
  const closedToday = shifts.filter((x) => x.closed_at && wibDate(x.closed_at) === today);

  let lowStock: number | null = null;
  const outlet = outlets.find((o) => !o.is_warehouse) ?? outlets[0];
  if (outlet && hasFeature(s.plan, "stock_basic")) {
    const levels = await stockLevels(s, outlet.id);
    const tracked = new Set(products.filter((p) => p.track_stock).map((p) => p.id));
    const variants = (await s.store.list("product_variants")).filter((v) => tracked.has(v.product_id));
    lowStock = variants.filter((v) => (levels.get(v.id) ?? 0) <= v.min_stock).length;
  }

  const digest: Digest = {
    business: s.business?.name ?? "",
    date: today,
    revenue: t.revenue,
    transactions: t.count,
    yesterdayRevenue: y.revenue,
    grossProfit: hasFeature(s.plan, "report_gross_profit") ? paidToday.reduce((n, o) => n + netSales(o) - o.cogs, 0) : null,
    top: [...qty].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([name, q]) => ({ name, qty: q })),
    lowStock,
    cashDifference: hasFeature(s.plan, "shift") && closedToday.length ? closedToday.reduce((n, x) => n + (x.difference ?? 0), 0) : null,
  };

  return {
    today: t,
    digest,
    alerts: cashierAlerts({ orders, shifts, names: new Map(staff.map((u) => [u.id, u.name])) }),
    trend: { revenue: trend(t.revenue, y.revenue), count: trend(t.count, y.count), avg: trend(t.avg, y.avg) },
    lowStock,
    shiftOpen: shifts.some((x) => !x.closed_at),
    checklist: [
      { label: "Tambah produk pertama", done: products.length > 0, href: "/dashboard/products" },
      { label: "Atur rekening bank atau QRIS", done: banks.some((b) => b.is_active) || !!settings[0]?.qris_image || !!settings[0]?.qris_merchant, href: "/dashboard/settings/payments" },
      { label: "Catat transaksi pertama", done: orders.length > 0, href: "/pos" },
    ],
  };
}
