import { z } from "zod";
import type { Feature, Quota } from "@/lib/entitlements/plans";
import { hasFeature } from "@/lib/entitlements/plans";
import { assertFeature } from "@/lib/entitlements/server";
import { HttpError } from "@/lib/api";
import { hashPin } from "@/lib/pin";
import { ALL_PERMISSIONS } from "@/lib/permissions";
import { createHash, randomBytes } from "node:crypto";
import { newWebhookSecret } from "@/lib/webhook";
import { audit } from "./audit";
import { BANKS } from "./payments";
import type { Session } from "./session";
import type { TableName } from "./types";

const money = z.number().int().min(0).max(1_000_000_000_000);
const bps = z.number().int().min(0).max(10000);
const id = z.string().min(1).max(64);
const text = (max = 120) => z.string().trim().min(1).max(max);
const optText = (max = 120) => z.string().trim().max(max).nullable().optional().transform((v) => v || null);
const tiers = z.array(z.object({ min_qty: z.number().int().min(2), price: money })).max(10);

type AnyRow = Record<string, unknown> & { id: string };

export type Resource = {
  schema: z.ZodObject<z.ZodRawShape>;
  /** fitur yang wajib dimiliki untuk membaca & menulis */
  feature?: Feature;
  quota?: Quota;
  /** izin untuk mutasi (default "manage") */
  perm?: string;
  /** field yang disembunyikan dari respons */
  hidden?: string[];
  prepare?: (s: Session, input: AnyRow, before?: AnyRow) => Promise<AnyRow> | AnyRow;
  afterInsert?: (s: Session, row: AnyRow, input: AnyRow) => Promise<void>;
  afterUpdate?: (s: Session, before: AnyRow, after: AnyRow, input: AnyRow) => Promise<void>;
  decorate?: (s: Session, rows: AnyRow[]) => Promise<AnyRow[]>;
};

const variantSchema = z.object({
  product_id: id,
  name: text(60),
  sku: optText(40),
  barcode: optText(40),
  price: money,
  cost: money.default(0),
  min_stock: z.number().int().min(0).default(0),
  wholesale_tiers: tiers.default([]),
});

async function auditPrice(s: Session, entity: string, before: AnyRow, after: AnyRow) {
  if (before.price !== after.price)
    await audit(s, "price_change", entity, after.id, { price: before.price }, { price: after.price });
}

export const RESOURCES: Partial<Record<TableName, Resource>> = {
  categories: { schema: z.object({ name: text(60), sort_order: z.number().int().default(0) }) },

  products: {
    quota: "products",
    // price/cost/barcode/sku = varian default "Reguler" (produk sederhana)
    schema: z.object({
      name: text(),
      category_id: id.nullable().default(null),
      image: z.string().max(60000).regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/, "Format foto tidak didukung").nullable().optional(),
      track_stock: z.boolean().default(true),
      is_active: z.boolean().default(true),
      price: money,
      cost: money.default(0),
      sku: optText(40),
      barcode: optText(40),
      min_stock: z.number().int().min(0).default(0),
    }),
    prepare: (_s, input) => {
      const variantKeys = ["price", "cost", "sku", "barcode", "min_stock"];
      return Object.fromEntries(Object.entries(input).filter(([k]) => !variantKeys.includes(k))) as AnyRow;
    },
    afterInsert: async (s, row, input) => {
      await s.store.insert("product_variants", {
        product_id: row.id,
        name: "Reguler",
        price: input.price as number,
        cost: (input.cost as number) ?? 0,
        sku: (input.sku as string) ?? null,
        barcode: (input.barcode as string) ?? null,
        min_stock: (input.min_stock as number) ?? 0,
      });
    },
    afterUpdate: async (s, _before, after, input) => {
      if (input.price === undefined) return;
      const [v] = await s.store.list("product_variants", { product_id: after.id });
      if (!v) return;
      const patch = { price: input.price as number, cost: (input.cost as number) ?? v.cost, sku: (input.sku as string) ?? v.sku, barcode: (input.barcode as string) ?? v.barcode, min_stock: (input.min_stock as number) ?? v.min_stock };
      const updated = await s.store.update("product_variants", v.id, patch);
      await auditPrice(s, "product_variants", v as unknown as AnyRow, updated as unknown as AnyRow);
    },
    decorate: async (s, rows) => {
      const variants = await s.store.list("product_variants");
      return rows.map((r) => {
        const vs = variants.filter((v) => v.product_id === r.id);
        const v = vs[0];
        return { ...r, price: v?.price ?? 0, cost: v?.cost ?? 0, sku: v?.sku ?? null, barcode: v?.barcode ?? null, min_stock: v?.min_stock ?? 0, variant_count: vs.length };
      });
    },
  },

  product_variants: {
    schema: variantSchema,
    prepare: async (s, input, before) => {
      // varian tambahan (>1 per produk) & harga grosir = Retail lengkap
      const siblings = await s.store.list("product_variants", { product_id: input.product_id as string });
      if (!before && siblings.length >= 1 && s.business.mode === "retail") assertFeature(s, "retail_full");
      if (!before && siblings.length >= 1 && s.business.mode === "fnb") assertFeature(s, "fnb_full");
      if ((input.wholesale_tiers as unknown[] | undefined)?.length) assertFeature(s, "retail_full");
      return input;
    },
    afterUpdate: (s, before, after) => auditPrice(s, "product_variants", before, after),
  },

  modifiers: {
    feature: "fnb_full",
    schema: z.object({
      product_id: id.nullable().default(null),
      group_name: text(40),
      name: text(60),
      price: money.default(0),
      is_required: z.boolean().default(false),
    }),
  },
  ingredients: {
    feature: "fnb_full",
    schema: z.object({ name: text(60), unit: text(12), min_stock: z.number().int().min(0).default(0), cost_per_unit: money.default(0) }),
  },
  recipes: {
    feature: "fnb_full",
    schema: z.object({ variant_id: id, ingredient_id: id, qty: z.number().int().positive().max(1_000_000) }),
  },
  outlets: {
    quota: "outlets",
    schema: z.object({
      name: text(),
      mode: z.enum(["fnb", "retail"]),
      address: optText(200),
      is_warehouse: z.boolean().default(false),
      tax_bps: bps.default(0),
      tax_inclusive: z.boolean().default(false),
      service_charge_bps: bps.default(0),
      rounding_step: z.union([z.literal(0), z.literal(100), z.literal(500), z.literal(1000)]).default(0),
      receipt_width: z.union([z.literal(58), z.literal(80)]).default(58),
    }),
    prepare: (s, input) => {
      if (input.is_warehouse) assertFeature(s, "warehouse");
      return input;
    },
  },
  tables: {
    feature: "fnb_full",
    schema: z.object({ outlet_id: id, name: text(30), capacity: z.number().int().min(1).max(50).default(4) }),
  },
  customers: {
    feature: "crm",
    perm: "pos",
    schema: z.object({ name: text(), phone: optText(20), points: z.number().int().min(0).default(0) }),
  },
  promos: {
    feature: "promo",
    schema: z.object({
      name: text(),
      type: z.enum(["percent", "nominal", "bundle", "happy_hour"]),
      code: optText(30).transform((v) => v?.toUpperCase() ?? null),
      rules: z.object({
        bps: bps.optional(),
        amount: money.optional(),
        min_subtotal: money.optional(),
        variant_ids: z.array(id).max(20).optional(),
        start_hour: z.number().int().min(0).max(24).optional(),
        end_hour: z.number().int().min(0).max(24).optional(),
        days: z.array(z.number().int().min(0).max(6)).optional(),
        quota: z.number().int().min(1).nullable().optional(),
      }),
      starts_at: z.string().datetime().nullable().default(null),
      ends_at: z.string().datetime().nullable().default(null),
      is_active: z.boolean().default(true),
    }),
  },
  users_roles: {
    quota: "users",
    hidden: ["pin_hash"],
    decorate: async (_s, rows) => rows.map((r) => ({ ...r, has_pin: !!r.pin_hash })),
    schema: z.object({
      name: text(60),
      role: z.enum(["owner", "manager", "cashier", "staff", "custom"]),
      outlet_id: id.nullable().default(null),
      pin: z.string().regex(/^\d{4,6}$/, "PIN 4–6 digit").optional(),
      permissions: z.array(z.enum(ALL_PERMISSIONS)).max(20).default([]),
      commission_bps: bps.default(0),
    }),
    prepare: async (s, input, before) => {
      // hanya pemilik yang boleh membuat/mengubah akun pemilik (cegah eskalasi oleh manajer)
      if ((input.role === "owner" || before?.role === "owner") && s.user.role !== "owner") throw new HttpError(403, "Hanya pemilik yang bisa mengatur akun pemilik.", "FORBIDDEN");
      if (input.role === "custom" || (input.permissions as string[] | undefined)?.length) assertFeature(s, "custom_role");
      if ((input.commission_bps as number | undefined) && !hasFeature(s.plan, "commission")) assertFeature(s, "commission");
      if (input.pin) {
        const pinHash = hashPin(input.pin as string, s.business.id);
        const clash = (await s.store.list("users_roles")).find((u) => u.pin_hash === pinHash && u.id !== before?.id);
        if (clash) throw new HttpError(409, "PIN sudah dipakai karyawan lain.", "CONFLICT");
        input.pin_hash = pinHash;
      }
      delete input.pin;
      return input;
    },
  },
  purchase_orders: {
    feature: "purchase_order",
    perm: "inventory",
    schema: z.object({
      outlet_id: id,
      supplier_name: text(),
      status: z.enum(["draft", "ordered", "cancelled"]).default("draft"),
      items: z.array(z.object({ variant_id: id, qty: z.number().int().positive(), cost: money })).min(1).max(100),
    }),
    prepare: (_s, input, before) => {
      if (before?.status === "received") throw new HttpError(409, "PO yang sudah diterima tidak bisa diubah.", "CONFLICT");
      const items = input.items as { qty: number; cost: number }[] | undefined;
      if (items) input.total = items.reduce((t, i) => t + i.qty * i.cost, 0);
      return input;
    },
  },
  api_keys: {
    feature: "api_webhook",
    hidden: ["key_hash", "webhook_secret"],
    schema: z.object({ name: text(60), webhook_url: z.string().url().max(300).startsWith("https://", "Webhook wajib HTTPS").nullable().default(null) }),
    prepare: (_s, input, before) => {
      if (before) return input;
      const secret = `tl_${randomBytes(24).toString("hex")}`;
      // secret hanya dikembalikan sekali saat dibuat; yang disimpan hanya hash
      const webhookSecret = newWebhookSecret();
      return { ...input, key_prefix: secret.slice(0, 10), key_hash: hashApiKey(secret), webhook_secret: webhookSecret, __secret: secret, __webhook_secret: webhookSecret };
    },
  },

  // rekening tujuan transfer yang ditampilkan kasir; semua paket
  bank_accounts: {
    schema: z.object({
      bank: z.enum(BANKS),
      account_no: z.string().trim().regex(/^[0-9]{5,30}$/, "No. rekening hanya angka (5–30 digit)"),
      account_name: text(120),
      is_active: z.boolean().default(true),
    }),
  },
};

/** Tabel yang hanya bisa dibaca lewat API generik (mutasi via endpoint khusus). */
export const READ_ONLY: Partial<Record<TableName, Feature | null>> = {
  orders: null,
  order_items: null,
  order_payments: null,
  shifts: "shift",
  cash_movements: "shift",
  stock_movements: "stock_basic",
  attendance_logs: "attendance",
  audit_logs: "audit_log",
};

export const hashApiKey = (key: string) => createHash("sha256").update(key).digest("hex");
