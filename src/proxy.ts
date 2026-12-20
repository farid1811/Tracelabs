import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSuperAdminEmail } from "@/lib/super-admin";

/** Guard sebelum render (status HTTP asli): /onboarding wajib login, /admin hanya super admin (404). Halaman tetap mengecek ulang. */
export async function proxy(req: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const admin = req.nextUrl.pathname.startsWith("/admin");
  if (!url || !key) return admin ? NextResponse.rewrite(new URL("/_admin-tidak-ada", req.url)) : NextResponse.next(); // mode demo
  const sb = createServerClient(url, key, { cookies: { getAll: () => req.cookies.getAll(), setAll: () => {} } });
  const user = (await sb.auth.getUser()).data.user;
  if (admin) return isSuperAdminEmail(user?.email) ? NextResponse.next() : NextResponse.rewrite(new URL("/_admin-tidak-ada", req.url));
  return user ? NextResponse.next() : NextResponse.redirect(new URL("/login?tab=daftar", req.url));
}

export const config = { matcher: ["/admin", "/admin/:path*", "/onboarding"] };
