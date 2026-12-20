import { NextResponse } from "next/server";
import { landingPath } from "@/lib/data/session";
import { isSupabaseConfigured, supabaseServer } from "@/lib/supabase/server";

// Link konfirmasi email Supabase (PKCE) → tukar ?code jadi sesi → onboarding/dashboard.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  if (code && isSupabaseConfigured()) {
    const sb = await supabaseServer();
    const { error } = await sb.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(await landingPath(sb), url.origin));
  }
  // beda browser (verifier PKCE tidak ada) atau link kedaluwarsa
  return NextResponse.redirect(new URL("/login?konfirmasi=gagal", url.origin));
}
