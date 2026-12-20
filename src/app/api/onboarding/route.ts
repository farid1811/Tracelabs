import { cookies } from "next/headers";
import { HttpError, errorResponse, json } from "@/lib/api";
import { MemoryStore, demoDb } from "@/lib/data/memory";
import { bootstrapBusiness, onboardingSchema } from "@/lib/data/onboarding";
import { DEMO_COOKIE } from "@/lib/data/session";
import { SupabaseStore } from "@/lib/data/supabase-store";
import { isSupabaseConfigured, supabaseServer } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const { name, mode, outletName, template } = onboardingSchema.parse(await req.json());
    if (!isSupabaseConfigured()) {
      const id = crypto.randomUUID();
      demoDb().businesses.push({ id, name, mode, owner_id: null, created_at: new Date().toISOString() });
      await bootstrapBusiness(new MemoryStore(id), mode, name, { userId: null, name: "Pemilik" }, outletName, template);
      (await cookies()).set(DEMO_COOKIE, id, { httpOnly: true, sameSite: "lax", path: "/" });
      return json({ id }, 201);
    }
    const sb = await supabaseServer();
    const { data: auth } = await sb.auth.getUser();
    if (!auth.user) throw new HttpError(401, "Silakan masuk dulu.", "UNAUTHENTICATED");
    const { data: biz, error } = await sb.from("businesses").insert({ name, mode, owner_id: auth.user.id }).select().single();
    if (error) throw new Error(error.message);
    // urutan penting untuk RLS: subscription & owner dulu, baru tabel lain
    await bootstrapBusiness(new SupabaseStore(biz.id, sb), mode, name, { userId: auth.user.id, name: String(auth.user.user_metadata?.full_name || auth.user.email || "Pemilik").slice(0, 120) }, outletName, template);
    return json({ id: biz.id }, 201);
  } catch (e) {
    return errorResponse(e);
  }
}
