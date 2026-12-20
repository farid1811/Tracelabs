import { cookies } from "next/headers";
import { OPERATOR_COOKIE, landingPath } from "@/lib/data/session";
import { z } from "zod";
import { HttpError, errorResponse, json } from "@/lib/api";
import { authMessage } from "@/lib/auth-message";
import { emailField, otpCode } from "@/lib/otp";
import { isSupabaseConfigured, supabaseServer } from "@/lib/supabase/server";

const password = z.string().min(8, "Kata sandi minimal 8 karakter");
const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("login"), email: emailField, password }),
  z.object({ action: z.literal("signup"), name: z.string().trim().min(2, "Nama minimal 2 huruf").max(120), email: emailField, password }),
  z.object({ action: z.literal("verify"), email: emailField, token: otpCode }),
  z.object({ action: z.literal("resend"), email: emailField }),
  z.object({ action: z.literal("reset_request"), email: emailField }),
  z.object({ action: z.literal("reset_confirm"), email: emailField, token: otpCode, password }),
  z.object({ action: z.literal("logout") }),
]);

const fail = (error: { code?: string; message?: string; status?: number }) =>
  new HttpError(400, authMessage(error), /email_not_confirmed|not confirmed/i.test(`${error.code} ${error.message}`) ? "EMAIL_NOT_CONFIRMED" : "AUTH_ERROR");

export async function POST(req: Request) {
  try {
    if (!isSupabaseConfigured()) throw new HttpError(404, "Supabase belum dikonfigurasi.", "NOT_FOUND");
    const body = schema.parse(await req.json());
    const sb = await supabaseServer();
    (await cookies()).delete(OPERATOR_COOKIE);
    const emailRedirectTo = `${new URL(req.url).origin}/auth/callback`;
    switch (body.action) {
      case "logout":
        await sb.auth.signOut();
        return json({ ok: true });
      case "signup": {
        const { data, error } = await sb.auth.signUp({ email: body.email, password: body.password, options: { emailRedirectTo, data: { full_name: body.name } } });
        if (error) throw fail(error);
        // konfirmasi email aktif → belum ada sesi sampai kode OTP dimasukkan
        return json(data.session ? { ok: true, next: "/onboarding" } : { ok: true, confirm: true, email: body.email });
      }
      case "verify": {
        const { error } = await sb.auth.verifyOtp({ email: body.email, token: body.token, type: "signup" });
        if (error) throw fail(error);
        return json({ ok: true, next: "/onboarding" });
      }
      case "resend": {
        const { error } = await sb.auth.resend({ type: "signup", email: body.email, options: { emailRedirectTo } });
        if (error) throw fail(error);
        return json({ ok: true });
      }
      case "reset_request": {
        // Supabase tidak membedakan email terdaftar/tidak → tidak membocorkan daftar akun
        const { error } = await sb.auth.resetPasswordForEmail(body.email);
        if (error) throw fail(error);
        return json({ ok: true });
      }
      case "reset_confirm": {
        // kode sudah terpakai di percobaan sebelumnya (mis. sandi ditolak) → sesi pemulihan masih aktif, cukup ganti sandi
        const { data } = await sb.auth.getUser();
        if (data.user?.email !== body.email) {
          const { error } = await sb.auth.verifyOtp({ email: body.email, token: body.token, type: "recovery" });
          if (error) throw fail(error);
        }
        const { error } = await sb.auth.updateUser({ password: body.password });
        if (error) throw fail(error);
        return json({ ok: true, next: await landingPath(sb) });
      }
      case "login": {
        const { error } = await sb.auth.signInWithPassword({ email: body.email, password: body.password });
        if (error) throw fail(error);
        return json({ ok: true, next: await landingPath(sb) });
      }
    }
  } catch (e) {
    return errorResponse(e);
  }
}
