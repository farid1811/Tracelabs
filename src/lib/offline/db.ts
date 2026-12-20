import Dexie, { type Table } from "dexie";
import type { Outlet, PayMethod, Promo, SelectedModifier, WholesaleTier } from "@/lib/data/types";
import type { OrderPayload, ShiftPayload } from "@/lib/pos/payload";

export type LocalVariant = { id: string; name: string; sku: string | null; barcode: string | null; price: number; min_stock: number; wholesale_tiers: WholesaleTier[]; stock: number };
export type LocalProduct = { id: string; name: string; image?: string | null; category_id: string | null; track_stock: boolean; variants: LocalVariant[]; barcodes: string[] };
export type LocalCategory = { id: string; name: string; sort_order: number };
export type LocalCustomer = { id: string; name: string; phone: string | null; points: number };
export type SyncStatus = "pending" | "syncing" | "failed" | "synced";

/** Data struk yang tidak dikirim ke server (nama outlet, kasir, label baris). */
export type ReceiptLine = { name: string; qty: number; unit_price: number; modifiers: SelectedModifier[]; line_total: number; discount: number; note?: string | null };
export type ReceiptData = {
  number: string;
  outletName: string;
  outletAddress: string | null;
  cashier: string;
  customer?: string | null;
  table?: string | null;
  lines: ReceiptLine[];
  subtotal: number;
  discount_total: number;
  service_charge: number;
  tax_total: number;
  taxInclusive: boolean;
  rounding: number;
  total: number;
  change: number;
  payments?: { method: PayMethod; amount: number; provider?: string | null; reference?: string | null }[];
};

export type PendingOrder = {
  client_tx_id: string;
  payload: OrderPayload;
  receipt: ReceiptData;
  sync_status: SyncStatus;
  attempts: number;
  last_error: string | null;
  next_try_at: number;
  created_at: string;
};
export type PendingShift = {
  client_shift_id: string;
  payload: ShiftPayload;
  sync_status: SyncStatus;
  attempts: number;
  last_error: string | null;
};
export type CatalogMeta = {
  business: { id: string; name: string; mode: "fnb" | "retail" };
  plan: string;
  features: string[];
  usage: { transactions: number; limit: number | null };
  outlets: Outlet[];
  modifiers: { id: string; product_id: string | null; group_name: string; name: string; price: number; is_required: boolean }[];
  tables: { id: string; name: string; capacity: number }[];
  promos: Promo[];
  employees: { id: string; name: string; role: string }[];
  user: { id: string; name: string; role: string; permissions: string[] };
  /** opsional: katalog lama di perangkat belum punya data ini */
  payment?: PaymentConfig;
};
export type PaymentConfig = {
  methods: PayMethod[];
  banks: { id: string; bank: string; account_no: string; account_name: string }[];
  qris_merchant: string | null;
  qris_image: string | null;
};

export class PosDB extends Dexie {
  localProducts!: Table<LocalProduct, string>;
  localCategories!: Table<LocalCategory, string>;
  localCustomers!: Table<LocalCustomer, string>;
  pendingOrders!: Table<PendingOrder, string>;
  pendingShifts!: Table<PendingShift, string>;
  meta!: Table<{ key: string; value: unknown }, string>;

  constructor(name = "trace-pos") {
    super(name);
    this.version(1).stores({
      localProducts: "id, category_id, *barcodes, name",
      localCategories: "id, sort_order",
      localCustomers: "id, phone, name",
      pendingOrders: "client_tx_id, sync_status, created_at",
      pendingShifts: "client_shift_id, sync_status",
      meta: "key",
    });
  }
}

let instance: PosDB | null = null;
export const getDb = () => (instance ??= new PosDB());

export async function getMeta<T>(db: PosDB, key: string): Promise<T | undefined> {
  return (await db.meta.get(key))?.value as T | undefined;
}
export const setMeta = (db: PosDB, key: string, value: unknown) => db.meta.put({ key, value });

/** Simpan katalog server ke IndexedDB (dipanggil saat online). */
export async function saveCatalog(
  db: PosDB,
  c: CatalogMeta & { categories: LocalCategory[]; products: Omit<LocalProduct, "barcodes">[]; customers: LocalCustomer[] },
) {
  const { categories, products, customers, ...meta } = c;
  await db.transaction("rw", [db.localProducts, db.localCategories, db.localCustomers, db.meta], async () => {
    // ganti bisnis di perangkat yang sama: katalog lama dibuang (antrean order tetap disimpan)
    await Promise.all([db.localProducts.clear(), db.localCategories.clear(), db.localCustomers.clear()]);
    await db.localCategories.bulkPut(categories);
    await db.localCustomers.bulkPut(customers);
    await db.localProducts.bulkPut(products.map((p) => ({ ...p, barcodes: p.variants.flatMap((v) => [v.barcode, v.sku].filter((x): x is string => !!x)) })));
    await setMeta(db, "catalog", meta);
    await setMeta(db, "lastCatalogSyncAt", new Date().toISOString());
  });
}

/** Simpan/ubah order di antrean lokal; selalu kembali ke status pending agar terkirim ulang. */
export async function queueOrder(db: PosDB, payload: OrderPayload, receipt: ReceiptData) {
  const prev = await db.pendingOrders.get(payload.client_tx_id);
  await db.pendingOrders.put({
    client_tx_id: payload.client_tx_id,
    payload,
    receipt,
    sync_status: "pending",
    attempts: 0,
    last_error: null,
    next_try_at: 0,
    created_at: prev?.created_at ?? payload.created_at,
  });
}

export async function queueShift(db: PosDB, payload: ShiftPayload) {
  await db.pendingShifts.put({ client_shift_id: payload.id, payload, sync_status: "pending", attempts: 0, last_error: null });
}

export const countUnsynced = (db: PosDB) => db.pendingOrders.where("sync_status").notEqual("synced").count();
