import { z } from "zod";

const money = z.number().int().min(0).max(1_000_000_000_000);
const id = z.string().min(1).max(64);
const discount = z.object({ type: z.enum(["percent", "nominal"]), value: z.number().int().min(0) }).nullable().optional();

export const orderPayloadSchema = z.object({
  client_tx_id: z.string().uuid(),
  outlet_id: id,
  shift_id: z.string().uuid().nullable().optional(),
  order_type: z.enum(["dine_in", "takeaway", "delivery"]).default("takeaway"),
  table_id: id.nullable().optional(),
  customer_id: id.nullable().optional(),
  cashier_id: id.nullable().optional(),
  status: z.enum(["open", "paid"]),
  created_at: z.string().datetime(),
  note: z.string().max(300).nullable().optional(),
  items: z
    .array(
      z.object({
        variant_id: id,
        name: z.string().max(160),
        qty: z.number().int().positive().max(10000),
        unit_price: money, // harga dasar/grosir saat transaksi dibuat (sebelum modifier)
        modifiers: z.array(z.object({ id, name: z.string().max(80), price: money })).max(20).default([]),
        discount,
        note: z.string().max(200).nullable().optional(),
      }),
    )
    .min(1)
    .max(200),
  order_discount: discount,
  promo_code: z.string().max(30).nullable().optional(),
  points_redeemed: z.number().int().min(0).default(0),
  payments: z
    .array(
      z.object({
        method: z.enum(["cash", "qris", "card", "ewallet", "transfer"]),
        amount: money,
        tendered: money.nullable().optional(),
        provider: z.string().trim().max(40).nullable().optional(),
        reference: z.string().trim().max(60).nullable().optional(),
      }),
    )
    .max(10)
    .default([]),
  total: money, // klaim klien, dibandingkan dengan hitung ulang server
});
export type OrderPayload = z.infer<typeof orderPayloadSchema>;

export const shiftPayloadSchema = z.object({
  id: z.string().uuid(),
  outlet_id: id,
  cashier_id: id.nullable().optional(),
  opened_at: z.string().datetime(),
  opening_cash: money,
  movements: z
    .array(z.object({ id: z.string().uuid(), type: z.enum(["in", "out"]), amount: money.min(1), note: z.string().max(200), created_at: z.string().datetime() }))
    .max(500)
    .default([]),
  closed_at: z.string().datetime().nullable().optional(),
  actual_cash: money.nullable().optional(),
});
export type ShiftPayload = z.infer<typeof shiftPayloadSchema>;

export const syncRequestSchema = z.object({
  shifts: z.array(z.unknown()).max(50).default([]),
  orders: z.array(z.unknown()).max(20).default([]),
});

export type SyncResult = {
  client_tx_id?: string;
  shift_id?: string;
  status: "created" | "updated" | "duplicate" | "rejected";
  order_id?: string;
  error?: string;
  code?: string;
};
