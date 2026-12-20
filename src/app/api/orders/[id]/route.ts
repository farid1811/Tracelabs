import { HttpError, json, withSession } from "@/lib/api";
import { orderActionSchema, voidOrRefund } from "@/lib/data/inventory";

type Ctx = { params: Promise<{ id: string }> };

export const GET = withSession(async (s, _req, { params }: Ctx) => {
  const { id } = await params;
  const order = await s.store.get("orders", id);
  if (!order) throw new HttpError(404, "Transaksi tidak ditemukan.", "NOT_FOUND");
  const [items, payments] = await Promise.all([s.store.list("order_items", { order_id: id }), s.store.list("order_payments", { order_id: id })]);
  return json({ ...order, items, payments });
});

export const POST = withSession(async (s, req, { params }: Ctx) => {
  const { id } = await params;
  return json(await voidOrRefund(s, id, orderActionSchema.parse(await req.json())));
});
