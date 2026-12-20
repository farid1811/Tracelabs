import { cookies } from "next/headers";
import { OPERATOR_COOKIE, landingPath } from "@/lib/data/session";
import { z } from "zod";
import { HttpError, errorResponse, json } from "@/lib/api";
import { isSupabaseConfigured, supabaseServer } from "@/lib/supabase/server";

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("login"), email: z.string().email(), password: z.string().min(8, "Kata sandi minimal 8 karakter") }),
  z.object({ action: z.literal("signup"), name: z.string().trim().min(2, "Nama minimal 2 huruf").max(120), email: z.string().email(), password: z.string().min(8, "Kata sandi minimal 8 karakter") }),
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
    if (body.action === "signup") {
      const emailRedirectTo = `${new URL(req.url).origin}/auth/callback`;
      const { data, error } = await sb.auth.signUp({ email: body.email, password: body.password, options: { emailRedirectTo, data: { full_name: body.name } } });
      if (error) throw new HttpError(400, signupError(error.message), "AUTH_ERROR");
      // konfirmasi email aktif → belum ada sesi sampai link di email diklik
      return json(data.session ? { ok: true, next: "/onboarding" } : { ok: true, confirm: true });
    }
    const { error } = await sb.auth.signInWithPassword({ email: body.email, password: body.password });
    if (error) throw new HttpError(400, error.message === "Invalid login credentials" ? "Email atau kata sandi salah." : error.message, "AUTH_ERROR");
    return json({ ok: true, next: await landingPath(sb) });
  } catch (e) {
    return errorResponse(e);
  }
}

function signupError(msg: string) {
  if (/already registered/i.test(msg)) return "Email sudah terdaftar. Silakan masuk.";
  if (/invalid|not authorized/i.test(msg)) return "Email tidak bisa dipakai untuk mendaftar. Periksa penulisan atau gunakan email lain.";
  return msg;
}
