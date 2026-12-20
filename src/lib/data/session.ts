import { cookies } from "next/headers";
import { connection } from "next/server";
import type { Plan } from "@/lib/entitlements/plans";
import { verifyOperatorToken } from "@/lib/pin";
import { isSupabaseConfigured, supabaseServer } from "@/lib/supabase/server";
import { MemoryStore, demoDb } from "./memory";
import type { Store } from "./store";
import { SupabaseStore } from "./supabase-store";
import type { Business, Role, Subscription } from "./types";

export const DEMO_COOKIE = "tl_demo_biz";
export const OPERATOR_COOKIE = "tl_operator";

export type Session = {
  mode: "demo" | "supabase";
  business: Business;
  subscription: Subscription;
  plan: Plan;
  user: { id: string; name: string; role: Role; permissions: string[] };
  store: Store;
};

export async function getSession(): Promise<Session | null> {
  await connection(); // sesi selalu per request: jangan pernah di-prerender
  if (!isSupabaseConfigured()) {
    const id = (await cookies()).get(DEMO_COOKIE)?.value;
    const business = demoDb().businesses.find((b) => b.id === id);
    if (!business) return null;
    const store = new MemoryStore(business.id);
    return build("demo", business, store, { id: "demo-owner", name: "Pemilik (Demo)", role: "owner", permissions: [] });
  }
  const sb = await supabaseServer();
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) return null;
  const { data: membership } = await sb
    .from("users_roles")
    .select("business_id, name, role, permissions, businesses(*)")
    .eq("user_id", auth.user.id)
    .limit(1)
    .maybeSingle();
  if (!membership) return null;
  const business = membership.businesses as unknown as Business;
  const store = new SupabaseStore(business.id, sb);
  return build("supabase", business, store, {
    id: auth.user.id,
    name: membership.name,
    role: membership.role,
    permissions: membership.permissions ?? [],
  });
}

async function build(mode: Session["mode"], business: Business, store: Store, user: Session["user"]): Promise<Session> {
  const [subscription] = await store.list("subscriptions");
  // kasir yang aktif via PIN menggantikan identitas akun → izin role/custom role berlaku di server
  const token = (await cookies()).get(OPERATOR_COOKIE)?.value;
  const op = token ? await store.get("users_roles", token.split(".")[0]).catch(() => null) : null;
  if (op && verifyOperatorToken(token!, op.pin_hash)) user = { id: op.id, name: op.name, role: op.role, permissions: op.permissions ?? [] };
  return { mode, business, store, user, subscription, plan: subscription?.plan ?? "trial" };
}

/** Tujuan setelah login/konfirmasi email: akun tanpa bisnis harus onboarding dulu (dashboard akan memantulkan ke /login). */
export async function landingPath(sb: Awaited<ReturnType<typeof supabaseServer>>): Promise<"/onboarding" | "/dashboard"> {
  const { count } = await sb.from("users_roles").select("id", { count: "exact", head: true });
  return count ? "/dashboard" : "/onboarding";
}
