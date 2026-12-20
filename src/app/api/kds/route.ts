import { z } from "zod";
import { HttpError, assertCan, json, withSession } from "@/lib/api";
import { assertFeature } from "@/lib/entitlements/server";

/** Antrean dapur: order hari ini yang belum disajikan. */
export const GET = withSession(async (s, req) => {
  assertFeature(s, "kds");
  const outlet = new URL(req.url).searchParams.get("outlet");
  const since = new Date(Date.now() - 18 * 3_600_000).toISOString();
  const orders = (await s.store.list("orders"))
    .filter((o) => o.kitchen_status !== "served" && (o.status === "open" || o.status === "paid") && o.created_at >= since && (!outlet || o.outlet_id === outlet))
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
  const tables = new Map((await s.store.list("tables")).map((t) => [t.id, t.name]));
  const items = await s.store.list("order_items");
  return json(
    orders.map((o) => ({
      id: o.id, number: o.client_tx_id.slice(0, 8).toUpperCase(), order_type: o.order_type, table: o.table_id ? tables.get(o.table_id) ?? null : null,
      kitchen_status: o.kitchen_status, created_at: o.created_at,
      items: items.filter((i) => i.order_id === o.id).map((i) => ({ name: i.name, qty: i.qty, modifiers: i.modifiers.map((m) => m.name), note: i.note })),
    })),
  );
});

const schema = z.object({ id: z.string().min(1), kitchen_status: z.enum(["new", "cooking", "ready", "served"]) });

export const POST = withSession(async (s, req) => {
  assertFeature(s, "kds");
  assertCan(s, "kds");
  const { id, kitchen_status } = schema.parse(await req.json());
  if (!(await s.store.get("orders", id))) throw new HttpError(404, "Order tidak ditemukan.", "NOT_FOUND");
  return json(await s.store.update("orders", id, { kitchen_status }));
});
