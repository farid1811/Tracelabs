import { hasFeature } from "@/lib/entitlements/plans";
import { wibDate } from "@/lib/reports/aggregate";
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
  const [orders, products, banks, settings, outlets, shifts] = await Promise.all([
    s.store.list("orders"), s.store.list("products"), s.store.list("bank_accounts"), s.store.list("payment_settings"), s.store.list("outlets"), s.store.list("shifts"),
  ]);
  const day = (d: string) => {
    const xs = orders.filter((o) => o.status === "paid" && wibDate(o.created_at) === d);
    const revenue = xs.reduce((t, o) => t + o.total, 0);
    return { revenue, count: xs.length, avg: xs.length ? Math.round(revenue / xs.length) : 0 };
  };
  const t = day(today);
  const y = day(yesterday);

  let lowStock: number | null = null;
  const outlet = outlets.find((o) => !o.is_warehouse) ?? outlets[0];
  if (outlet && hasFeature(s.plan, "stock_basic")) {
    const levels = await stockLevels(s, outlet.id);
    const tracked = new Set(products.filter((p) => p.track_stock).map((p) => p.id));
    const variants = (await s.store.list("product_variants")).filter((v) => tracked.has(v.product_id));
    lowStock = variants.filter((v) => (levels.get(v.id) ?? 0) <= v.min_stock).length;
  }

  return {
    today: t,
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
