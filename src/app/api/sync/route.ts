import { json, withSession } from "@/lib/api";
import { orderHooks } from "@/lib/data/order-hooks";
import { applyOrder, applyShift } from "@/lib/data/orders";
import { syncRequestSchema } from "@/lib/pos/payload";

/** Sync idempotent dari kasir offline: shift dibuka dulu → order → shift ditutup (agar selisih kas lengkap). */
export const POST = withSession(async (s, req) => {
  const { shifts, orders } = syncRequestSchema.parse(await req.json());
  const results = [];
  for (const sh of shifts) results.push(await applyShift(s, sh, false));
  for (const o of orders) results.push(await applyOrder(s, o, orderHooks));
  for (const sh of shifts) if ((sh as { closed_at?: string })?.closed_at) results.push(await applyShift(s, sh, true));
  return json({ results });
});
