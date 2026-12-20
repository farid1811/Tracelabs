import { z } from "zod";
import type { Store } from "./store";
import type { Mode } from "./types";

export const onboardingSchema = z.object({
  name: z.string().trim().min(2, "Nama bisnis minimal 2 huruf").max(120),
  mode: z.enum(["fnb", "retail"]),
  outletName: z.string().trim().max(120).optional(),
});

const DAY = 86_400_000;

/** Isi awal bisnis baru: owner, subscription trial 14 hari, outlet utama, kategori contoh. */
export async function bootstrapBusiness(store: Store, mode: Mode, name: string, owner: { userId: string | null; name: string }, outletName?: string) {
  // owner WAJIB pertama: RLS tabel lain mensyaratkan user sudah anggota bisnis
  await store.insert("users_roles", { user_id: owner.userId, name: owner.name, role: "owner" });
  await store.insert("subscriptions", { plan: "trial", trial_ends_at: new Date(Date.now() + 14 * DAY).toISOString() });
  await store.insert("outlets", {
    name: outletName || `${name} — Utama`,
    mode,
    tax_bps: mode === "fnb" ? 1000 : 1100,
    tax_inclusive: mode === "retail",
  });
  for (const [i, c] of (mode === "fnb" ? ["Makanan", "Minuman"] : ["Umum"]).entries())
    await store.insert("categories", { name: c, sort_order: i });
}
