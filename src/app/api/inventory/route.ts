import { json, withSession } from "@/lib/api";
import { inventorySchema, runInventory, stockLevels } from "@/lib/data/inventory";
import { hasFeature } from "@/lib/entitlements/plans";
import { assertFeature } from "@/lib/entitlements/server";

/** Level stok per outlet: varian (produk dilacak) + bahan baku. */
export const GET = withSession(async (s, req) => {
  assertFeature(s, "stock_basic");
  const outlets = await s.store.list("outlets");
  const asked = new URL(req.url).searchParams.get("outlet");
  const outlet = outlets.find((o) => o.id === asked) ?? outlets[0];
  const levels = await stockLevels(s, outlet.id);
  const products = new Map((await s.store.list("products")).map((p) => [p.id, p]));
  const variants = (await s.store.list("product_variants"))
    .filter((v) => products.get(v.product_id)?.track_stock)
    .map((v) => {
      const p = products.get(v.product_id)!;
      return { id: v.id, kind: "variant", name: p.name === v.name || v.name === "Reguler" ? p.name : `${p.name} — ${v.name}`, sku: v.sku, unit: "pcs", stock: levels.get(v.id) ?? 0, min_stock: v.min_stock, cost: v.cost };
    });
  const ingredients = hasFeature(s.plan, "fnb_full")
    ? (await s.store.list("ingredients")).map((g) => ({ id: g.id, kind: "ingredient", name: g.name, sku: null, unit: g.unit, stock: levels.get(g.id) ?? 0, min_stock: g.min_stock, cost: g.cost_per_unit }))
    : [];
  return json({ outlet, outlets, items: [...variants, ...ingredients].sort((a, b) => a.name.localeCompare(b.name)) });
});

export const POST = withSession(async (s, req) => json(await runInventory(s, inventorySchema.parse(await req.json())), 201));
