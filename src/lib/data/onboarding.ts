import { z } from "zod";
import type { Store } from "./store";
import { TEMPLATES } from "./templates";
import type { Mode } from "./types";

export const onboardingSchema = z.object({
  name: z.string().trim().min(2, "Nama bisnis minimal 2 huruf").max(120),
  mode: z.enum(["fnb", "retail"]),
  outletName: z.string().trim().max(120).optional(),
  template: z.enum(TEMPLATES.map((t) => t.id) as [string, ...string[]]).optional(),
});

const DAY = 86_400_000;

/** Isi awal bisnis baru: owner, subscription trial 14 hari, outlet utama, kategori (+ produk contoh bila memilih template). */
export async function bootstrapBusiness(store: Store, mode: Mode, name: string, owner: { userId: string | null; name: string }, outletName?: string, templateId?: string) {
  // owner WAJIB pertama: RLS tabel lain mensyaratkan user sudah anggota bisnis
  await store.insert("users_roles", { user_id: owner.userId, name: owner.name, role: "owner" });
  await store.insert("subscriptions", { plan: "trial", trial_ends_at: new Date(Date.now() + 14 * DAY).toISOString() });
  await store.insert("outlets", {
    name: outletName || `${name} — Utama`,
    mode,
    tax_bps: mode === "fnb" ? 1000 : 1100,
    tax_inclusive: mode === "retail",
  });
  const tpl = TEMPLATES.find((t) => t.id === templateId && t.mode === mode);
  const cats = tpl ? tpl.categories : Object.fromEntries((mode === "fnb" ? ["Makanan", "Minuman"] : ["Umum"]).map((c) => [c, []]));
  for (const [i, [c, items]] of Object.entries(cats).entries()) {
    const cat = await store.insert("categories", { name: c, sort_order: i });
    for (const [pname, price, cost] of items) {
      // template F&B: stok tidak dilacak (biasanya pakai resep); retail: dilacak, mulai dari 0
      const p = await store.insert("products", { name: pname, category_id: cat.id, track_stock: mode === "retail" });
      await store.insert("product_variants", { product_id: p.id, name: "Reguler", price, cost, min_stock: mode === "retail" ? 5 : 0 });
    }
  }
}
