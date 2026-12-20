import { formatRupiah } from "@/lib/money";
import { wibDate } from "@/lib/reports/aggregate";
import type { Order, Shift, StockMovement } from "./types";

const DAY = 86_400_000;
export const BASE_DAYS = 14;

/* ───────── Penjaga Kasir ───────── */

type AlertOrder = Pick<Order, "cashier_id" | "status" | "created_at" | "discount_total" | "promo_id">;
type AlertShift = Pick<Shift, "cashier_id" | "closed_at" | "difference">;
export type CashierAlert = { cashier: string; text: string };

/** Batal/refund atau diskon manual hari ini yang jauh di atas kebiasaan kasir, plus selisih kas shift. */
export function cashierAlerts(i: { orders: AlertOrder[]; shifts: AlertShift[]; names: Map<string, string>; now?: number }): CashierAlert[] {
  const now = i.now ?? Date.now();
  const today = wibDate(new Date(now).toISOString());
  const since = wibDate(new Date(now - BASE_DAYS * DAY).toISOString());
  // cashier_id kosong = transaksi oleh akun yang login, tanpa ganti kasir lewat PIN
  const name = (id: string | null) => (id ? i.names.get(id) ?? "Karyawan yang sudah dihapus" : "Akun utama (tanpa PIN kasir)");
  const kinds = [
    { hit: (o: AlertOrder) => o.status === "void" || o.status === "refunded", label: "transaksi dibatalkan/refund" },
    { hit: (o: AlertOrder) => o.discount_total > 0 && !o.promo_id, label: "transaksi dengan diskon manual" },
  ];
  const out: CashierAlert[] = [];
  for (const cashier of new Set(i.orders.filter((o) => wibDate(o.created_at) === today).map((o) => o.cashier_id))) {
    const mine = i.orders.filter((o) => o.cashier_id === cashier);
    for (const k of kinds) {
      const now_ = mine.filter((o) => k.hit(o) && wibDate(o.created_at) === today).length;
      const past = mine.filter((o) => k.hit(o) && wibDate(o.created_at) >= since && wibDate(o.created_at) < today).length;
      const avg = past / BASE_DAYS;
      // minimal 3 kejadian dan ≥ 2× rata-rata harian 14 hari terakhir
      if (now_ >= 3 && now_ >= 2 * avg) out.push({ cashier: name(cashier), text: `${now_} ${k.label} hari ini (biasanya ${avg.toFixed(1).replace(".", ",")}/hari)` });
    }
  }
  for (const s of i.shifts) {
    if (s.closed_at && wibDate(s.closed_at) === today && Math.abs(s.difference ?? 0) >= 10_000)
      out.push({ cashier: name(s.cashier_id), text: `Kas ${s.difference! < 0 ? "kurang" : "lebih"} ${formatRupiah(Math.abs(s.difference!))} saat tutup shift` });
  }
  return out;
}

/* ───────── Restok Pintar ───────── */

export type StockItem = { id: string; name: string; unit: string; stock: number; min_stock: number };
export type RestockItem = StockItem & { perDay: number; daysLeft: number | null; buy: number };

/** Kecepatan jual 14 hari → perkiraan habis & saran beli untuk stok 14 hari ke depan (minimal stok minimum). */
export function restockPlan(items: StockItem[], moves: Pick<StockMovement, "variant_id" | "ingredient_id" | "type" | "qty" | "created_at">[], now = Date.now()): RestockItem[] {
  const since = now - BASE_DAYS * DAY;
  const sold = new Map<string, number>();
  for (const m of moves) {
    if (m.type !== "sale" || Date.parse(m.created_at) < since) continue;
    const k = m.variant_id ?? m.ingredient_id!;
    sold.set(k, (sold.get(k) ?? 0) - m.qty);
  }
  return items
    .map((it) => {
      const perDay = Math.max(0, sold.get(it.id) ?? 0) / BASE_DAYS;
      const stock = Math.max(0, it.stock);
      const daysLeft = perDay ? Math.floor(stock / perDay) : null;
      const buy = Math.max(Math.ceil(perDay * BASE_DAYS), it.min_stock) - stock;
      return { ...it, perDay, daysLeft, buy: Math.max(0, Math.ceil(buy)) };
    })
    .filter((it) => it.buy > 0 && (it.stock <= it.min_stock || (it.daysLeft !== null && it.daysLeft <= 7)))
    .sort((a, b) => (a.daysLeft ?? 999) - (b.daysLeft ?? 999) || a.name.localeCompare(b.name));
}

/** "sudah habis" / "habis ±N hari" / "" (tidak ada penjualan). */
export const runOut = (it: Pick<RestockItem, "stock" | "daysLeft">) => (it.stock <= 0 ? "sudah habis" : it.daysLeft !== null ? `habis ±${it.daysLeft} hari` : "");

export function shoppingListText(business: string, items: RestockItem[]) {
  return [`Daftar belanja ${business}`, ...items.map((it) => `- ${it.name}: ${it.buy} ${it.unit} (sisa ${Math.max(0, it.stock)}${runOut(it) ? `, ${runOut(it)}` : ""})`)].join("\n");
}

/* ───────── Laporan Malam ───────── */

export type Digest = {
  business: string;
  date: string;
  revenue: number;
  transactions: number;
  yesterdayRevenue: number;
  grossProfit: number | null;
  top: { name: string; qty: number }[];
  lowStock: number | null;
  cashDifference: number | null;
};

export function digestText(d: Digest) {
  const diff = d.yesterdayRevenue ? Math.round(((d.revenue - d.yesterdayRevenue) / d.yesterdayRevenue) * 100) : null;
  const date = new Date(`${d.date}T12:00:00Z`).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  return [
    `Laporan ${d.business} — ${date}`,
    `Penjualan: ${formatRupiah(d.revenue)} (${d.transactions} transaksi)${diff === null ? "" : `, ${diff >= 0 ? "naik" : "turun"} ${Math.abs(diff)}% dari kemarin`}`,
    ...(d.grossProfit !== null ? [`Untung kotor: ${formatRupiah(d.grossProfit)}`] : []),
    ...(d.top.length ? [`Terlaris: ${d.top.map((t) => `${t.name} (${t.qty})`).join(", ")}`] : []),
    ...(d.lowStock ? [`Stok menipis: ${d.lowStock} produk`] : []),
    ...(d.cashDifference ? [`Selisih kas shift: ${d.cashDifference < 0 ? "kurang" : "lebih"} ${formatRupiah(Math.abs(d.cashDifference))}`] : []),
  ].join("\n");
}
