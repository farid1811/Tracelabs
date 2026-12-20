import { DEFAULTS, matches, type OrderCommit, type Row, type Store } from "./store";
import type { Business, TableName } from "./types";
import { seedDemo } from "./demo-seed";

export type Db = { businesses: Business[]; rows: { [K in TableName]?: Row<K>[] } };

// shortcut: data demo hidup di memori proses (hilang saat restart / beda instance serverless); pakai Supabase untuk produksi.
const g = globalThis as unknown as { __traceDemoDb?: Db };

export function demoDb(): Db {
  if (!g.__traceDemoDb) {
    g.__traceDemoDb = { businesses: [], rows: {} };
    seedDemo(g.__traceDemoDb);
  }
  return g.__traceDemoDb;
}

/** Hanya untuk test: reset database demo. */
export function resetDemoDb(seed = true): Db {
  g.__traceDemoDb = { businesses: [], rows: {} };
  if (seed) seedDemo(g.__traceDemoDb);
  return g.__traceDemoDb;
}

function tableRows<K extends TableName>(db: Db, table: K): Row<K>[] {
  return (db.rows[table] ??= [] as never) as Row<K>[];
}

export function insertRow<K extends TableName>(db: Db, businessId: string, table: K, row: Partial<Row<K>>): Row<K> {
  const full = {
    ...(DEFAULTS[table] as object),
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
    ...row,
    business_id: businessId,
  } as Row<K>;
  tableRows(db, table).push(full);
  return structuredClone(full);
}

const CASCADE: Partial<Record<TableName, [TableName, string][]>> = {
  products: [["product_variants", "product_id"], ["modifiers", "product_id"]],
  product_variants: [["recipes", "variant_id"]],
  ingredients: [["recipes", "ingredient_id"]],
  orders: [["order_items", "order_id"], ["order_payments", "order_id"]],
  outlets: [["tables", "outlet_id"]],
};

export class MemoryStore implements Store {
  constructor(readonly businessId: string, private db: Db = demoDb()) {}

  private own<K extends TableName>(table: K) {
    return tableRows(this.db, table).filter((r) => r.business_id === this.businessId);
  }

  async list<K extends TableName>(table: K, where?: Partial<Row<K>>) {
    return structuredClone(this.own(table).filter((r) => matches(r, where)));
  }
  async get<K extends TableName>(table: K, id: string) {
    const r = this.own(table).find((x) => x.id === id);
    return r ? structuredClone(r) : null;
  }
  async insert<K extends TableName>(table: K, row: Partial<Row<K>>) {
    return insertRow(this.db, this.businessId, table, row);
  }
  async update<K extends TableName>(table: K, id: string, patch: Partial<Row<K>>) {
    const r = this.own(table).find((x) => x.id === id);
    if (!r) throw new Error(`${table}/${id} tidak ditemukan`);
    Object.assign(r, patch, { id: r.id, business_id: r.business_id });
    return structuredClone(r);
  }
  // Mode demo: logika sama dengan RPC apply_order; perubahan dicatat agar bisa dibatalkan bila ada langkah gagal.
  async commitOrder(c: OrderCommit) {
    const undo: (() => void)[] = [];
    const add = <K extends TableName>(t: K, row: Partial<Row<K>>) => {
      const r = insertRow(this.db, this.businessId, t, row);
      undo.push(() => { const rows = tableRows(this.db, t); rows.splice(rows.findIndex((x) => x.id === r.id), 1); });
      return r;
    };
    const patch = <K extends TableName>(t: K, row: Row<K>, p: Partial<Row<K>>) => {
      const before = structuredClone(row);
      Object.assign(row, p);
      undo.push(() => Object.assign(row, before));
    };
    const drop = (t: "order_items" | "order_payments", orderId: string) => {
      const rows = tableRows(this.db, t);
      const gone = rows.filter((x) => x.business_id === this.businessId && x.order_id === orderId);
      for (const g of gone) rows.splice(rows.indexOf(g), 1);
      undo.push(() => rows.push(...gone));
    };
    try {
      const existing = this.own("orders").find((o) => o.client_tx_id === c.order.client_tx_id);
      if (existing && existing.status !== "open") return { order_id: existing.id, duplicate: true };
      let orderId: string;
      if (existing) {
        patch("orders", existing, { ...c.order, created_at: existing.created_at }); // seperti RPC: waktu buka bill dipertahankan
        drop("order_items", existing.id);
        drop("order_payments", existing.id);
        orderId = existing.id;
      } else {
        orderId = add("orders", c.order).id;
      }
      for (const i of c.items) add("order_items", { ...i, order_id: orderId });
      for (const p of c.payments) add("order_payments", { ...p, order_id: orderId });
      if (c.order.status === "paid") {
        for (const m of c.stock) add("stock_movements", { ...m, ref_id: orderId });
        const cust = c.customer && this.own("customers").find((x) => x.id === c.customer!.id);
        if (cust) patch("customers", cust, { points: Math.max(0, cust.points + c.customer!.points_delta), total_spent: cust.total_spent + c.customer!.spent_delta });
        const promo = c.promo_id && this.own("promos").find((x) => x.id === c.promo_id);
        if (promo) patch("promos", promo, { used_count: promo.used_count + 1 });
      }
      return { order_id: orderId, duplicate: false };
    } catch (e) {
      for (const u of undo.reverse()) u();
      throw e;
    }
  }

  async remove(table: TableName, id: string) {
    const rows = tableRows(this.db, table);
    const i = rows.findIndex((x) => x.id === id && x.business_id === this.businessId);
    if (i < 0) return;
    rows.splice(i, 1);
    // tiru ON DELETE CASCADE di SQL
    for (const [child, col] of CASCADE[table] ?? []) {
      for (const r of this.own(child).filter((x) => (x as Record<string, unknown>)[col] === id)) await this.remove(child, r.id);
    }
  }
}
