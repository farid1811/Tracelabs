import { z } from "zod";
import { json, withSession } from "@/lib/api";
import { importRowSchema } from "@/lib/data/product-import";
import { createRow } from "@/lib/data/route-helpers";
import { PlanError } from "@/lib/entitlements/server";

const body = z.object({ rows: z.array(importRowSchema).min(1).max(500) });

/** Impor produk massal. Nama yang sudah ada dilewati (aman diunggah ulang); kuota paket tetap dicek per baris. */
export const POST = withSession(async (s, req) => {
  const { rows } = body.parse(await req.json());
  const lower = (x: string) => x.trim().toLowerCase();
  const cats = new Map((await s.store.list("categories")).map((c) => [lower(c.name), c.id]));
  const names = new Set((await s.store.list("products")).map((p) => lower(p.name)));
  let created = 0;
  const skipped: string[] = [];
  for (const r of rows) {
    if (names.has(lower(r.name))) { skipped.push(r.name); continue; }
    let category_id: string | null = null;
    if (r.category) {
      category_id = cats.get(lower(r.category)) ?? null;
      if (!category_id) {
        category_id = String((await createRow(s, "categories", { name: r.category, sort_order: cats.size })).id);
        cats.set(lower(r.category), category_id);
      }
    }
    try {
      await createRow(s, "products", { name: r.name, category_id, price: r.price, cost: r.cost ?? 0, sku: r.sku ?? null, barcode: r.barcode ?? null, min_stock: r.min_stock ?? 0 });
    } catch (e) {
      if (e instanceof PlanError) return json({ created, skipped, stopped: e.message }, created ? 201 : 403);
      throw e;
    }
    names.add(lower(r.name));
    created++;
  }
  return json({ created, skipped }, 201);
});
