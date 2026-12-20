import { cookies } from "next/headers";
import { z } from "zod";
import { HttpError, errorResponse, json } from "@/lib/api";
import { seedDemoHistory } from "@/lib/data/demo-history";
import { MemoryStore, demoDb } from "@/lib/data/memory";
import { DEMO_COOKIE, OPERATOR_COOKIE } from "@/lib/data/session";
import { PLANS } from "@/lib/entitlements/plans";
import { isSupabaseConfigured } from "@/lib/supabase/server";

const schema = z.object({ businessId: z.string().optional(), plan: z.enum(PLANS).optional(), logout: z.boolean().optional() });

/** Mode demo saja: masuk/ganti bisnis demo, simulasi ganti paket, keluar. */
export async function POST(req: Request) {
  try {
    if (isSupabaseConfigured()) throw new HttpError(404, "Mode demo tidak aktif.", "NOT_FOUND");
    const body = schema.parse(await req.json());
    const jar = await cookies();
    jar.delete(OPERATOR_COOKIE);
    if (body.logout) {
      jar.delete(DEMO_COOKIE);
      return json({ ok: true });
    }
    const id = body.businessId ?? jar.get(DEMO_COOKIE)?.value;
    if (!demoDb().businesses.some((b) => b.id === id)) throw new HttpError(404, "Bisnis demo tidak ditemukan.", "NOT_FOUND");
    jar.set(DEMO_COOKIE, id!, { httpOnly: true, sameSite: "lax", path: "/" });
    if (body.businessId) await seedDemoHistory(id!);
    if (body.plan) {
      const store = new MemoryStore(id!);
      const [sub] = await store.list("subscriptions");
      const now = Date.now();
      // pindah ke Trial = mulai trial baru (14 hari, kuota transaksi dihitung dari sekarang)
      const trial = body.plan === "trial" ? { created_at: new Date(now).toISOString(), trial_ends_at: new Date(now + 14 * 86_400_000).toISOString() } : {};
      await store.update("subscriptions", sub.id, { plan: body.plan, status: "active", ...trial });
    }
    return json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
