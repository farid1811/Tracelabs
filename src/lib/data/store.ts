import type { TableName, Tables } from "./types";

export type Row<K extends TableName> = Tables[K];

/** Akses data yang selalu terkunci ke satu business_id (demo in-memory atau Supabase + RLS). */
export interface Store {
  readonly businessId: string;
  list<K extends TableName>(table: K, where?: Partial<Row<K>>): Promise<Row<K>[]>;
  get<K extends TableName>(table: K, id: string): Promise<Row<K> | null>;
  insert<K extends TableName>(table: K, row: Partial<Row<K>>): Promise<Row<K>>;
  update<K extends TableName>(table: K, id: string, patch: Partial<Row<K>>): Promise<Row<K>>;
  remove(table: TableName, id: string): Promise<void>;
  /** Simpan order + item + pembayaran + stok + poin + kuota promo secara atomik (semua atau tidak sama sekali). */
  commitOrder(c: OrderCommit): Promise<{ order_id: string; duplicate: boolean }>;
}

type Draft<K extends TableName, Omit_ extends keyof Row<K>> = Omit<Row<K>, "id" | "business_id" | "created_at" | Omit_>;
export type OrderCommit = {
  order: Omit<Draft<"orders", "kitchen_status">, never> & { created_at: string };
  items: Draft<"order_items", "order_id">[];
  payments: Draft<"order_payments", "order_id">[];
  /** hanya ditulis bila order lunas; ref_id = id order */
  stock: Pick<Row<"stock_movements">, "outlet_id" | "variant_id" | "ingredient_id" | "type" | "qty">[];
  customer: { id: string; points_delta: number; spent_delta: number } | null;
  promo_id: string | null;
};

/** Nilai default kolom (harus sama dengan DEFAULT di supabase/migrations). */
export const DEFAULTS: { [K in TableName]?: Partial<Row<K>> } = {
  subscriptions: { status: "active", trial_ends_at: null, current_period_end: null },
  outlets: { address: null, is_warehouse: false, tax_bps: 0, tax_inclusive: false, service_charge_bps: 0, rounding_step: 0, receipt_width: 58 },
  users_roles: { user_id: null, outlet_id: null, permissions: [], pin_hash: null, commission_bps: 0 },
  categories: { sort_order: 0 },
  products: { category_id: null, track_stock: true, is_active: true, image: null },
  product_variants: { sku: null, barcode: null, cost: 0, min_stock: 0, wholesale_tiers: [] },
  modifiers: { product_id: null, price: 0, is_required: false },
  ingredients: { min_stock: 0, cost_per_unit: 0 },
  tables: { capacity: 4 },
  shifts: { cashier_id: null, closed_at: null, cash_in: 0, cash_out: 0, expected_cash: null, actual_cash: null, difference: null },
  orders: {
    shift_id: null, table_id: null, customer_id: null, cashier_id: null, promo_id: null, status: "paid",
    kitchen_status: "new", subtotal: 0, discount_total: 0, service_charge: 0, tax_total: 0, rounding: 0,
    total: 0, cogs: 0, points_earned: 0, points_redeemed: 0, note: null, paid_at: null,
  },
  order_items: { modifiers: [], discount: 0, cost: 0, note: null },
  order_payments: { tendered: null, change: null, provider: null, reference: null },
  payment_settings: { methods: ["cash", "qris", "transfer", "ewallet", "card"], qris_merchant: null, qris_image: null },
  bank_accounts: { is_active: true },
  stock_movements: { variant_id: null, ingredient_id: null, ref_id: null, note: null },
  purchase_orders: { status: "draft", items: [], total: 0, received_at: null },
  customers: { phone: null, points: 0, total_spent: 0 },
  promos: { code: null, rules: {}, used_count: 0, starts_at: null, ends_at: null, is_active: true },
  attendance_logs: { outlet_id: null, clock_out: null },
  audit_logs: { entity_id: null, before: null, after: null },
  api_keys: { webhook_url: null },
};

export function matches<T>(row: T, where?: Partial<T>): boolean {
  if (!where) return true;
  return (Object.keys(where) as (keyof T)[]).every((k) => row[k] === where[k]);
}
