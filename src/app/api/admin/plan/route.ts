import { z } from "zod";
import { HttpError, errorResponse, json } from "@/lib/api";
import { requireAdmin } from "@/lib/admin";
import { PLANS } from "@/lib/entitlements/plans";

const schema = z.object({ business: z.string().uuid(), plan: z.enum(PLANS), days: z.number().int().min(0).max(3660).default(0) });

export async function POST(req: Request) {
  try {
    const { sb } = await requireAdmin();
    const b = schema.parse(await req.json());
    const { error } = await sb.rpc("admin_set_plan", { p_business: b.business, p_plan: b.plan, p_days: b.days });
    if (error) throw new HttpError(400, error.message, "ADMIN_ERROR");
    return json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
