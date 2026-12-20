import { DEFAULTS, matches, type Row, type Store } from "./store";
import type { Business, TableName } from "./types";
import { seedDemo } from "./demo-seed";

type Db = { businesses: Business[]; rows: { [K in TableName]?: Row<K>[] } };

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
