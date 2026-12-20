import { after } from "next/server";
import { deliverWebhook } from "@/lib/webhook";
import { hasFeature } from "@/lib/entitlements/plans";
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

  async afterPaid(s, order) {
    const targets = (await s.store.list("api_keys")).filter((k) => k.webhook_url?.startsWith("https://"));
    if (!targets.length) return;
    const data = { id: order.id, client_tx_id: order.client_tx_id, outlet_id: order.outlet_id, total: order.total, created_at: order.created_at };
    const send = () => Promise.all(targets.map((k) => deliverWebhook(k.webhook_url!, k.webhook_secret, "order.paid", data)));
    // kirim setelah respons sync selesai agar kasir tidak menunggu retry
    try {
      after(send);
    } catch {
      void send(); // di luar request (mis. test/skrip)
    }
  },
};
