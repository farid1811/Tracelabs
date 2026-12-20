import { hashPin } from "@/lib/pin";
import type { Plan } from "@/lib/entitlements/plans";
import { insertRow } from "./memory";
import type { Business, Mode, TableName, Tables } from "./types";

type Db = Parameters<typeof insertRow>[0];

import { DEMO_FNB_ID, DEMO_RETAIL_ID } from "./demo-ids";
export { DEMO_FNB_ID, DEMO_RETAIL_ID };
export const DEMO_PINS = { owner: "1234", manager: "2222", cashier: "1111", staff: "3333" } as const;

const DAY = 86_400_000;

/** Contoh QR (berisi teks "CONTOH QRIS … BUKAN PEMBAYARAN ASLI") untuk data demo/dummy. */
const SAMPLE_QRIS = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMYAAADGAQAAAACh4MLwAAABdklEQVR42u2YMW7lMAxEn0IDKekb5Cj0zYI90t5A/yi5AV0aoDEp9P9Wu81WLCIIKqRmMOQMxx7i7+t+41/r5wVQAliiDGlaBgBRLVCHJFz3DucnYJKyC6NjHMB7Pu6da4dzbK2qfR7XHhuP92zYiQ/Tr1ezNcG2AYIN7g0+fh8fubk4W+k0/uxGOnVJKrh28HnvSJJmD95CiyufQL0uqwk2aVncWqaJqwc2ymVJAS5lmNSm36Z9jQJL6jzGzjVGj7mANE3TJECvU1I18d7zuPZHwXYe+NzOMfYu/raoK5cSZVhiTXSqJYSAME18SrPogg2XZViCT8swqY2/gasIW+aWUS6TmvAmzRV9YQ2INrxJRSxFlM+C8tmFtwSfuAqWVCE61VTPpKRpGeriIW+cY4yxEcq49mfcvLp4b6zssc4i1rhvkpEgLKN8rggHlHfCpql86QLohU2WrOS2bqpVvz2nPLja1PT5nYVr2Ugbfxs//7j+6+UbZJVKvQ5JqoIAAAAASUVORK5CYII=";

type ProductSeed = {
  cat: string;
  name: string;
  variants: { name: string; price: number; cost: number; sku?: string; barcode?: string; stock?: number; min?: number; tiers?: { min_qty: number; price: number }[] }[];
  recipe?: [string, number][];
};

function seedBusiness(db: Db, id: string, name: string, mode: Mode, plan: Plan, opts: {
  outlets: Partial<Tables["outlets"]>[];
  categories: string[];
  products: ProductSeed[];
  ingredients?: { name: string; unit: string; cost: number; stock: number; min: number }[];
  modifiers?: Partial<Tables["modifiers"]>[];
  tables?: number;
}) {
  const now = Date.now();
  const ins = <K extends TableName>(t: K, row: Partial<Tables[K]>) => insertRow(db, id, t, row);
  const biz: Business = { id, name, mode, owner_id: null, created_at: new Date(now - 30 * DAY).toISOString() };
  db.businesses.push(biz);
  ins("subscriptions", {
    plan,
    trial_ends_at: new Date(now + 14 * DAY).toISOString(),
    current_period_end: new Date(now + 30 * DAY).toISOString(),
  });
  const outlets = opts.outlets.map((o) => ins("outlets", { mode, ...o }));
  const main = outlets[0];
  for (const [role, label] of [["owner", "Pemilik"], ["manager", "Manajer"], ["cashier", "Kasir Ani"], ["staff", "Staff Budi"]] as const) {
    ins("users_roles", {
      name: label,
      role,
      outlet_id: role === "owner" ? null : main.id,
      pin_hash: hashPin(DEMO_PINS[role], id),
      commission_bps: role === "cashier" ? 100 : 0,
    });
  }
  const cats = Object.fromEntries(opts.categories.map((c, i) => [c, ins("categories", { name: c, sort_order: i }).id]));
  const ingr = Object.fromEntries(
    (opts.ingredients ?? []).map((g) => {
      const row = ins("ingredients", { name: g.name, unit: g.unit, cost_per_unit: g.cost, min_stock: g.min });
      ins("stock_movements", { outlet_id: main.id, ingredient_id: row.id, type: "purchase", qty: g.stock, note: "Stok awal" });
      return [g.name, row.id];
    }),
  );
  for (const p of opts.products) {
    const prod = ins("products", { name: p.name, category_id: cats[p.cat], track_stock: true });
    for (const v of p.variants) {
      const variant = ins("product_variants", {
        product_id: prod.id,
        name: v.name,
        price: v.price,
        cost: v.cost,
        sku: v.sku ?? null,
        barcode: v.barcode ?? null,
        min_stock: v.min ?? 5,
        wholesale_tiers: v.tiers ?? [],
      });
      if (v.stock) for (const o of outlets) {
        ins("stock_movements", { outlet_id: o.id, variant_id: variant.id, type: "purchase", qty: o.is_warehouse ? v.stock * 4 : v.stock, note: "Stok awal" });
      }
      for (const [ing, qty] of p.recipe ?? []) ins("recipes", { variant_id: variant.id, ingredient_id: ingr[ing], qty });
    }
  }
  for (const m of opts.modifiers ?? []) ins("modifiers", m);
  for (let i = 1; i <= (opts.tables ?? 0); i++) ins("tables", { outlet_id: main.id, name: `Meja ${i}`, capacity: i <= 4 ? 2 : 4 });
  ins("customers", { name: "Rina Wulandari", phone: "6281234567890", points: 42, total_spent: 860000 });
  ins("customers", { name: "Andi Saputra", phone: "6281398765432", points: 8, total_spent: 145000 });
  ins("promos", { name: "Happy Hour 14-16", type: "happy_hour", rules: { bps: 1500, start_hour: 14, end_hour: 16 } });
  ins("promos", { name: "Voucher HEMAT10", type: "percent", code: "HEMAT10", rules: { bps: 1000, min_subtotal: 50000, quota: 100 } });
  ins("payment_settings", { methods: ["cash", "qris", "transfer", "ewallet", "card"], qris_merchant: name.toUpperCase(), qris_image: SAMPLE_QRIS });
  ins("bank_accounts", { bank: "BCA", account_no: "1234567890", account_name: name });
  ins("bank_accounts", { bank: "Mandiri", account_no: "1370012345678", account_name: name });
  return biz;
}

export function seedDemo(db: Db) {
  seedBusiness(db, DEMO_FNB_ID, "Kopi Senja", "fnb", "enterprise", {
    outlets: [
      { name: "Kopi Senja — Kemang", address: "Jl. Kemang Raya 12, Jakarta", tax_bps: 1000, service_charge_bps: 500, rounding_step: 100, receipt_width: 58 },
      { name: "Kopi Senja — Bintaro", address: "Bintaro Sektor 7", tax_bps: 1000, service_charge_bps: 0, rounding_step: 100, receipt_width: 80 },
    ],
    categories: ["Kopi", "Non-Kopi", "Makanan"],
    ingredients: [
      { name: "Biji Kopi", unit: "gram", cost: 250, stock: 5000, min: 1000 },
      { name: "Susu", unit: "ml", cost: 20, stock: 20000, min: 4000 },
      { name: "Gula Aren", unit: "ml", cost: 30, stock: 3000, min: 500 },
      { name: "Roti", unit: "pcs", cost: 4000, stock: 40, min: 10 },
    ],
    products: [
      { cat: "Kopi", name: "Es Kopi Susu Senja", variants: [{ name: "Reguler", price: 22000, cost: 0 }], recipe: [["Biji Kopi", 18], ["Susu", 150], ["Gula Aren", 20]] },
      { cat: "Kopi", name: "Americano", variants: [{ name: "Hot", price: 20000, cost: 0 }, { name: "Iced", price: 22000, cost: 0 }], recipe: [["Biji Kopi", 18]] },
      { cat: "Kopi", name: "Cappuccino", variants: [{ name: "Reguler", price: 28000, cost: 0 }], recipe: [["Biji Kopi", 18], ["Susu", 120]] },
      { cat: "Non-Kopi", name: "Matcha Latte", variants: [{ name: "Reguler", price: 30000, cost: 12000 }] },
      { cat: "Non-Kopi", name: "Teh Tarik", variants: [{ name: "Reguler", price: 18000, cost: 6000 }] },
      { cat: "Makanan", name: "Roti Bakar Coklat", variants: [{ name: "Reguler", price: 25000, cost: 0 }], recipe: [["Roti", 1]] },
      { cat: "Makanan", name: "Nasi Goreng Kampung", variants: [{ name: "Reguler", price: 35000, cost: 14000 }] },
    ],
    modifiers: [
      { group_name: "Gula", name: "Less Sugar", price: 0 },
      { group_name: "Tambahan", name: "Extra Shot", price: 6000 },
      { group_name: "Tambahan", name: "Oat Milk", price: 8000 },
    ],
    tables: 8,
  });
  seedBusiness(db, DEMO_RETAIL_ID, "Toko Maju Jaya", "retail", "growing", {
    outlets: [
      { name: "Maju Jaya — Pusat", address: "Pasar Baru Blok A-3, Bandung", tax_bps: 1100, tax_inclusive: true, rounding_step: 0, receipt_width: 80 },
      { name: "Gudang Pusat", address: "Jl. Soekarno-Hatta 88, Bandung", is_warehouse: true, tax_bps: 1100, tax_inclusive: true },
    ],
    categories: ["Sembako", "Minuman", "Pakaian"],
    products: [
      { cat: "Sembako", name: "Beras Premium 5kg", variants: [{ name: "5kg", price: 78000, cost: 68000, sku: "BRS-5KG", barcode: "8991001000019", stock: 40, min: 10, tiers: [{ min_qty: 5, price: 75000 }, { min_qty: 20, price: 72000 }] }] },
      { cat: "Sembako", name: "Minyak Goreng 2L", variants: [{ name: "2L", price: 36000, cost: 31000, sku: "MYK-2L", barcode: "8991001000026", stock: 60, min: 12, tiers: [{ min_qty: 12, price: 34000 }] }] },
      { cat: "Sembako", name: "Gula Pasir 1kg", variants: [{ name: "1kg", price: 17500, cost: 15000, sku: "GLA-1KG", barcode: "8991001000033", stock: 8, min: 10 }] },
      { cat: "Minuman", name: "Air Mineral 600ml", variants: [{ name: "600ml", price: 4000, cost: 2500, sku: "AIR-600", barcode: "8991001000040", stock: 200, min: 48, tiers: [{ min_qty: 24, price: 3500 }] }] },
      { cat: "Minuman", name: "Teh Botol 350ml", variants: [{ name: "350ml", price: 5500, cost: 4000, sku: "TEH-350", barcode: "8991001000057", stock: 120, min: 24 }] },
      { cat: "Pakaian", name: "Kaos Polos", variants: [
        { name: "Hitam / M", price: 45000, cost: 28000, sku: "KAOS-HTM-M", barcode: "8991001000064", stock: 15, min: 3 },
        { name: "Hitam / L", price: 45000, cost: 28000, sku: "KAOS-HTM-L", barcode: "8991001000071", stock: 12, min: 3 },
        { name: "Putih / M", price: 45000, cost: 28000, sku: "KAOS-PTH-M", barcode: "8991001000088", stock: 2, min: 3 },
      ] },
    ],
  });
}
