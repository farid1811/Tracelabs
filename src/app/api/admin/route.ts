import { connection } from "next/server";
import { errorResponse, json } from "@/lib/api";
import { requireAdmin } from "@/lib/admin";

export async function GET() {
  await connection(); // di luar try: penolakan prerender tidak boleh tertangkap errorResponse
  try {
    const { sb } = await requireAdmin();
    const [o, b] = await Promise.all([sb.rpc("admin_overview"), sb.rpc("admin_businesses")]);
    if (o.error || b.error) throw new Error((o.error ?? b.error)!.message);
    return json({ overview: o.data, businesses: b.data });
  } catch (e) {
    return errorResponse(e);
  }
}
