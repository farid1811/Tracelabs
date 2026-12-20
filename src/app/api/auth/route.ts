import { cookies } from "next/headers";
import { OPERATOR_COOKIE } from "@/lib/data/session";
import { z } from "zod";
import { HttpError, errorResponse, json } from "@/lib/api";
import { isSupabaseConfigured, supabaseServer } from "@/lib/supabase/server";

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.enum(["login", "signup"]), email: z.string().email(), password: z.string().min(8, "Kata sandi minimal 8 karakter") }),
  z.object({ action: z.literal("logout") }),
]);

export async function POST(req: Request) {
  try {
    if (!isSupabaseConfigured()) throw new HttpError(404, "Supabase belum dikonfigurasi.", "NOT_FOUND");
    const body = schema.parse(await req.json());
    const sb = await supabaseServer();
    (await cookies()).delete(OPERATOR_COOKIE);
    if (body.action === "logout") {
      await sb.auth.signOut();
      return json({ ok: true });
    }
    const { error } =
      body.action === "login"
        ? await sb.auth.signInWithPassword({ email: body.email, password: body.password })
        : await sb.auth.signUp({ email: body.email, password: body.password });
    if (error) throw new HttpError(400, error.message === "Invalid login credentials" ? "Email atau kata sandi salah." : error.message, "AUTH_ERROR");
    return json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
