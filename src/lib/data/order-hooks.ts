import { hasFeature } from "@/lib/entitlements/plans";
import { pointsEarned } from "@/lib/pos/cart";
import { extraDiscount } from "@/lib/pos/promo";
import { Reject, type OrderHooks } from "./orders";

/** Promo/voucher/poin divalidasi ulang di server dengan engine yang sama dengan kasir. */
export const orderHooks: OrderHooks = {
  async discount(s, p, base) {
    // promo otomatis (happy hour, bundling) berlaku tanpa kode → selalu dievaluasi bila paket punya fitur promo
    const promos = hasFeature(s.plan, "promo") ? await s.store.list("promos", { is_active: true }) : [];
    const customer = p.customer_id ? await s.store.get("customers", p.customer_id) : null;
    if (p.points_redeemed && !customer) throw new Reject("POINTS_INVALID", "Tukar poin butuh pelanggan.");
    const r = extraDiscount({
      promos,
      lines: p.items.map((i, idx) => ({ variant_id: i.variant_id, qty: i.qty, line_total: base.lines[idx].line_total })),
      net: base.net,
      code: p.promo_code,
      pointsRequested: p.points_redeemed,
      pointsAvailable: customer?.points ?? 0,
      at: p.created_at,
    });
    if (r.error) throw new Reject("PROMO_INVALID", r.error);
    if (r.points !== p.points_redeemed) throw new Reject("POINTS_INVALID", "Poin pelanggan tidak cukup.");
    return { amount: r.amount, promoId: r.promoId };
  },

  async afterPaid(s, order, p) {
    if (order.promo_id) {
      const promo = await s.store.get("promos", order.promo_id);
      if (promo) await s.store.update("promos", promo.id, { used_count: promo.used_count + 1 });
    }
    if (order.customer_id) {
      const c = await s.store.get("customers", order.customer_id);
      const earned = pointsEarned(order.total);
      if (c) await s.store.update("customers", c.id, { points: c.points - p.points_redeemed + earned, total_spent: c.total_spent + order.total });
      await s.store.update("orders", order.id, { points_earned: earned });
    }
    const hooks = (await s.store.list("api_keys")).filter((k) => k.webhook_url?.startsWith("https://"));
    // shortcut: kirim sekali tanpa retry/tanda tangan, upgrade ke antrean + HMAC bila ada integrasi nyata
    for (const k of hooks)
      void fetch(k.webhook_url!, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ event: "order.paid", order: { id: order.id, client_tx_id: order.client_tx_id, total: order.total, created_at: order.created_at } }),
        signal: AbortSignal.timeout(5000),
      }).catch(() => {});
  },
};
