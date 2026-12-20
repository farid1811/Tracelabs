import { z } from "zod";
import { HttpError, assertCan } from "@/lib/api";
import { assertFeature, assertWritable } from "@/lib/entitlements/server";
import { audit } from "./audit";
import { deductStock } from "./orders";
import type { Session } from "./session";

const id = z.string().min(1).max(64);
const target = z.object({ variant_id: id.optional(), ingredient_id: id.optional() }).refine((x) => !!x.variant_id !== !!x.ingredient_id, "Pilih produk atau bahan");

export const inventorySchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("adjust"), outlet_id: id, qty: z.number().int().refine((n) => n !== 0, "Jumlah tidak boleh 0"), note: z.string().max(200).default(""), item: target }),
  z.object({ action: z.literal("opname"), outlet_id: id, counts: z.array(z.object({ item: target, counted: z.number().int().min(0) })).min(1).max(1000) }),
  z.object({ action: z.literal("transfer"), from: id, to: id, items: z.array(z.object({ item: target, qty: z.number().int().positive() })).min(1).max(200), note: z.string().max(200).default("") }),
  z.object({ action: z.literal("po_receive"), po_id: id }),
]);
export type InventoryAction = z.infer<typeof inventorySchema>;

type Key = { variant_id?: string; ingredient_id?: string };
const keyOf = (k: Key) => k.variant_id ?? k.ingredient_id!;

/** Stok per item untuk satu outlet = Σ stock_movements. */
export async function stockLevels(s: Pick<Session, "store">, outletId: string) {
  const map = new Map<string, number>();
  for (const m of await s.store.list("stock_movements", { outlet_id: outletId })) {
    const k = m.variant_id ?? m.ingredient_id!;
    map.set(k, (map.get(k) ?? 0) + m.qty);
  }
  return map;
}

async function ownOutlet(s: Session, outletId: string) {
  const o = await s.store.get("outlets", outletId);
  if (!o) throw new HttpError(404, "Outlet tidak ditemukan.", "NOT_FOUND");
  return o;
}

export async function runInventory(s: Session, a: InventoryAction) {
  assertWritable(s);
  assertCan(s, "inventory");
  assertFeature(s, "stock_basic");
  switch (a.action) {
    case "adjust": {
      await ownOutlet(s, a.outlet_id);
      if (a.item.ingredient_id) assertFeature(s, "fnb_full");
      return s.store.insert("stock_movements", { outlet_id: a.outlet_id, ...a.item, type: a.qty > 0 ? "purchase" : "adjust", qty: a.qty, note: a.note || null });
    }
    case "opname": {
      await ownOutlet(s, a.outlet_id);
      const levels = await stockLevels(s, a.outlet_id);
      const ref = crypto.randomUUID();
      const changes = [];
      for (const c of a.counts) {
        const diff = c.counted - (levels.get(keyOf(c.item)) ?? 0);
        if (diff) changes.push(await s.store.insert("stock_movements", { outlet_id: a.outlet_id, ...c.item, type: "opname", qty: diff, ref_id: ref, note: "Hitung ulang stok" }));
      }
      return { ref, adjusted: changes.length };
    }
    case "transfer": {
      assertFeature(s, "stock_transfer");
      if (a.from === a.to) throw new HttpError(400, "Outlet asal dan tujuan harus berbeda.", "VALIDATION_ERROR");
      const [from, to] = [await ownOutlet(s, a.from), await ownOutlet(s, a.to)];
      const levels = await stockLevels(s, a.from);
      for (const it of a.items)
        if ((levels.get(keyOf(it.item)) ?? 0) < it.qty) throw new HttpError(409, "Stok di outlet asal tidak cukup untuk ditransfer.", "INSUFFICIENT_STOCK");
      // shortcut: dua insert berurutan, belum satu transaksi DB; untuk Supabase produksi gunakan RPC Postgres.
      const ref = crypto.randomUUID();
      for (const it of a.items) {
        await s.store.insert("stock_movements", { outlet_id: from.id, ...it.item, type: "transfer_out", qty: -it.qty, ref_id: ref, note: a.note || `Ke ${to.name}` });
        await s.store.insert("stock_movements", { outlet_id: to.id, ...it.item, type: "transfer_in", qty: it.qty, ref_id: ref, note: a.note || `Dari ${from.name}` });
      }
      return { ref };
    }
    case "po_receive": {
      assertFeature(s, "purchase_order");
      const po = await s.store.get("purchase_orders", a.po_id);
      if (!po) throw new HttpError(404, "PO tidak ditemukan.", "NOT_FOUND");
      if (po.status === "received" || po.status === "cancelled") throw new HttpError(409, "PO sudah diterima atau dibatalkan.", "CONFLICT");
      for (const it of po.items) {
        await s.store.insert("stock_movements", { outlet_id: po.outlet_id, variant_id: it.variant_id, type: "purchase", qty: it.qty, ref_id: po.id, note: `PO ${po.supplier_name}` });
        // HPP mengikuti harga beli terakhir
        if (await s.store.get("product_variants", it.variant_id)) await s.store.update("product_variants", it.variant_id, { cost: it.cost });
      }
      return s.store.update("purchase_orders", po.id, { status: "received", received_at: new Date().toISOString() });
    }
  }
}

export const orderActionSchema = z.object({ action: z.enum(["void", "refund"]), reason: z.string().trim().min(3, "Alasan minimal 3 huruf").max(200) });

/** Void (batal) atau refund/retur: stok dikembalikan, poin dibatalkan, tercatat di audit log. */
export async function voidOrRefund(s: Session, orderId: string, a: z.infer<typeof orderActionSchema>) {
  assertWritable(s);
  assertCan(s, a.action);
  const order = await s.store.get("orders", orderId);
  if (!order) throw new HttpError(404, "Transaksi tidak ditemukan.", "NOT_FOUND");
  if (a.action === "refund" && order.status !== "paid") throw new HttpError(409, "Hanya transaksi lunas yang bisa direfund.", "CONFLICT");
  if (a.action === "void" && order.status !== "paid" && order.status !== "open") throw new HttpError(409, "Transaksi sudah dibatalkan/direfund.", "CONFLICT");
  if (order.status === "paid") {
    const items = await s.store.list("order_items", { order_id: order.id });
    const variants = new Map((await s.store.list("product_variants")).map((v) => [v.id, v]));
    await deductStock(s, order, items, variants, 1, "return");
    if (order.customer_id) {
      const c = await s.store.get("customers", order.customer_id);
      if (c) await s.store.update("customers", c.id, { points: Math.max(0, c.points - order.points_earned + order.points_redeemed), total_spent: Math.max(0, c.total_spent - order.total) });
    }
  }
  const updated = await s.store.update("orders", order.id, { status: a.action === "void" ? "void" : "refunded", kitchen_status: "served" });
  await audit(s, a.action, "orders", order.id, { status: order.status, total: order.total }, { status: updated.status, reason: a.reason });
  return updated;
}
