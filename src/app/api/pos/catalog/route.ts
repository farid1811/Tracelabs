import { json, withSession } from "@/lib/api";
import { PLAN_CONFIG, hasFeature } from "@/lib/entitlements/plans";
import { countQuota } from "@/lib/entitlements/server";
import { paymentConfig } from "@/lib/data/payments";

/** Katalog lengkap untuk disimpan di IndexedDB kasir. ?outlet= menentukan stok yang dihitung. */
export const GET = withSession(async (s, req) => {
  const st = s.store;
  const outlets = (await st.list("outlets")).filter((o) => !o.is_warehouse);
  // outlet dari perangkat bisa milik bisnis lain (ganti akun) → abaikan dan pakai outlet pertama
  const asked = new URL(req.url).searchParams.get("outlet");
  const outletId = outlets.find((o) => o.id === asked)?.id ?? outlets[0]?.id;
  const [categories, products, variants, movements] = await Promise.all([
    st.list("categories"), st.list("products", { is_active: true }), st.list("product_variants"), st.list("stock_movements", { outlet_id: outletId }),
  ]);
  const stock = new Map<string, number>();
  for (const m of movements) if (m.variant_id) stock.set(m.variant_id, (stock.get(m.variant_id) ?? 0) + m.qty);
  const can = (f: Parameters<typeof hasFeature>[1]) => hasFeature(s.plan, f);
  const fnb = s.business.mode === "fnb" && can("fnb_full");
  return json({
    business: { id: s.business.id, name: s.business.name, mode: s.business.mode },
    plan: s.plan,
    features: PLAN_CONFIG[s.plan].features,
    usage: { transactions: await countQuota(s, "transactionsPerMonth"), limit: PLAN_CONFIG[s.plan].limits.transactionsPerMonth },
    outlets,
    categories: categories.sort((a, b) => a.sort_order - b.sort_order),
    products: products.map((p) => ({
      id: p.id,
      name: p.name,
      image: p.image ?? null,
      category_id: p.category_id,
      track_stock: p.track_stock,
      variants: variants
        .filter((v) => v.product_id === p.id)
        .map((v) => ({
          id: v.id, name: v.name, sku: v.sku, barcode: v.barcode, price: v.price, min_stock: v.min_stock,
          wholesale_tiers: can("retail_full") ? v.wholesale_tiers : [],
          stock: stock.get(v.id) ?? 0,
        })),
    })).filter((p) => p.variants.length),
    modifiers: fnb ? await st.list("modifiers") : [],
    tables: fnb ? (await st.list("tables", { outlet_id: outletId })) : [],
    customers: can("crm") ? (await st.list("customers")).map((c) => ({ id: c.id, name: c.name, phone: c.phone, points: c.points })) : [],
    promos: can("promo") ? (await st.list("promos", { is_active: true })) : [],
    employees: (await st.list("users_roles")).map((u) => ({ id: u.id, name: u.name, role: u.role })),
    user: s.user,
    payment: await paymentConfig(s.store),
  });
});
