"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { Coffee, ShoppingBasket } from "lucide-react";
import { api } from "@/lib/client-api";
import { DEMO_FNB_ID, DEMO_RETAIL_ID } from "@/lib/data/demo-ids";

const noop = () => () => {};

export function LoginForm({ supabase }: { supabase: boolean }) {
  const router = useRouter();
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState("");

  // dari /auth/callback; dibaca di klien agar halaman tetap statis (server snapshot = kosong)
  const callbackFailed = useSyncExternalStore(noop, () => location.search.includes("konfirmasi=gagal"), () => false);
  const notice = info || (callbackFailed ? "Link konfirmasi sudah dipakai, kedaluwarsa, atau dibuka di browser lain. Silakan masuk dengan email & kata sandi Anda." : "");

  async function run(fn: () => Promise<unknown>, to: string) {
    setBusy(true);
    setErr("");
    setInfo("");
    try {
      const res = (await fn()) as { next?: string; confirm?: boolean } | undefined;
      if (res?.confirm) {
        setInfo("Akun dibuat. Buka email Anda dan klik link konfirmasi untuk melanjutkan.");
        return;
      }
      router.push(res?.next ?? to);
      router.refresh();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="anim-fade-up w-full max-w-md rounded-2xl border border-pos-line bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold">Masuk ke TRACE POS</h1>
      <p className="mt-1 text-sm text-pos-muted">Kasir & backoffice untuk usaha F&B dan Retail.</p>

      {supabase ? (
        <form
          className="mt-6 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const action = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") ?? "login";
            run(() => api("/api/auth", { body: { action, email: f.get("email"), password: f.get("password") } }), "/dashboard");
          }}
        >
          <label className="block text-sm font-medium">
            Email
            <input name="email" type="email" required autoComplete="email" className="mt-1 w-full rounded-lg border border-pos-line px-3 py-2.5 transition-colors duration-150 focus:border-pos-accent" />
          </label>
          <label className="block text-sm font-medium">
            Kata sandi
            <input name="password" type="password" required minLength={8} autoComplete="current-password" className="mt-1 w-full rounded-lg border border-pos-line px-3 py-2.5 transition-colors duration-150 focus:border-pos-accent" />
          </label>
          <div className="flex gap-2">
            <button disabled={busy} value="login" className="min-h-12 flex-1 rounded-lg bg-pos-accent font-semibold text-white transition-[transform,background-color] duration-150 ease-out hover:bg-pos-accent-hover active:scale-[0.98] disabled:opacity-50">Masuk</button>
            <button disabled={busy} value="signup" className="min-h-12 flex-1 rounded-lg border border-pos-line font-semibold transition-[transform,background-color] duration-150 ease-out hover:bg-pos-bg active:scale-[0.98] disabled:opacity-50">Daftar</button>
          </div>
        </form>
      ) : (
        <div className="mt-6 space-y-3">
          <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-900">
            Mode demo lokal aktif (Supabase belum dikonfigurasi). Data tersimpan di memori server.
          </p>
          {[
            { id: DEMO_FNB_ID, name: "Kopi Senja", desc: "F&B · meja, modifier, resep, KDS", icon: Coffee },
            { id: DEMO_RETAIL_ID, name: "Toko Maju Jaya", desc: "Retail · barcode, varian, harga grosir", icon: ShoppingBasket },
          ].map((b) => (
            <button
              key={b.id}
              type="button"
              disabled={busy}
              onClick={() => run(() => api("/api/demo", { body: { businessId: b.id } }), "/dashboard")}
              className="flex min-h-16 w-full items-center gap-3 rounded-xl border border-pos-line p-3 text-left transition-[transform,border-color,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:border-pos-accent hover:shadow-sm active:translate-y-0 active:scale-[0.99] disabled:opacity-50"
            >
              <b.icon className="h-8 w-8 text-pos-accent" aria-hidden />
              <span>
                <span className="block font-semibold">Masuk demo: {b.name}</span>
                <span className="block text-xs text-pos-muted">{b.desc}</span>
              </span>
            </button>
          ))}
          <p className="text-xs text-pos-muted">PIN kasir demo: Pemilik 1234 · Manajer 2222 · Kasir 1111 · Staff 3333</p>
        </div>
      )}
      {notice && <p role="status" className="anim-fade mt-3 rounded-lg bg-blue-50 p-3 text-sm text-blue-900">{notice}</p>}
      {err && <p role="alert" className="mt-3 text-sm text-pos-bad">{err}</p>}
      <p className="mt-6 text-center text-sm text-pos-muted">
        Usaha baru? <Link href="/onboarding" className="font-semibold text-pos-accent">Buat bisnis</Link> · <Link href="/" className="hover:underline">Kembali ke situs</Link>
      </p>
    </div>
  );
}
