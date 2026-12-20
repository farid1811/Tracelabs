import { describe, expect, it } from "vitest";
import { MemoryStore, demoDb } from "./memory";
import { bootstrapBusiness, onboardingSchema } from "./onboarding";
import { TEMPLATES } from "./templates";

async function fresh(mode: "fnb" | "retail", template?: string) {
  const id = crypto.randomUUID();
  demoDb().businesses.push({ id, name: "Uji", mode, owner_id: null, created_at: new Date().toISOString() });
  const store = new MemoryStore(id);
  await bootstrapBusiness(store, mode, "Uji", { userId: null, name: "Pemilik" }, undefined, template);
  return store;
}

describe("onboarding + template katalog", () => {
  it("template kedai kopi: kategori + produk + varian Reguler berharga", async () => {
    const s = await fresh("fnb", "kopi");
    const tpl = TEMPLATES.find((t) => t.id === "kopi")!;
    expect((await s.list("categories")).map((c) => c.name)).toEqual(Object.keys(tpl.categories));
    const products = await s.list("products");
    expect(products).toHaveLength(Object.values(tpl.categories).flat().length);
    const variants = await s.list("product_variants");
    expect(variants.every((v) => v.name === "Reguler" && v.price > v.cost && Number.isInteger(v.price))).toBe(true);
    expect(products.every((p) => !p.track_stock)).toBe(true);
  });

  it("tanpa template / template beda mode → hanya kategori default", async () => {
    expect((await (await fresh("retail")).list("products"))).toHaveLength(0);
    expect((await (await fresh("retail", "kopi")).list("products"))).toHaveLength(0);
    expect((await (await fresh("retail", "kelontong")).list("products")).every((p) => p.track_stock)).toBe(true);
  });

  it("template tak dikenal ditolak Zod", () => {
    expect(onboardingSchema.safeParse({ name: "Toko", mode: "retail", template: "kasino" }).success).toBe(false);
    expect(TEMPLATES.every((t) => Object.values(t.categories).flat().length <= 50)).toBe(true); // muat kuota Trial
  });
});
