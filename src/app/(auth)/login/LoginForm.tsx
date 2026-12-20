"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { Coffee, Eye, EyeOff, ShoppingBasket } from "lucide-react";
import { ApiError, api } from "@/lib/client-api";
import { DEMO_FNB_ID, DEMO_RETAIL_ID } from "@/lib/data/demo-ids";
import { cooldownUntil } from "@/lib/otp";
import { CodeStep, type CodeTarget } from "./CodeStep";

const noop = () => () => {};
const INPUT = "mt-1 w-full rounded-lg border border-pos-line px-3 py-2.5 transition-colors duration-150 focus:border-pos-accent";

export function LoginForm({ supabase }: { supabase: boolean }) {
  const router = useRouter();
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [tab, setTab] = useState<"masuk" | "daftar" | null>(null);
  const [code, setCode] = useState<CodeTarget | null>(null);
  const [forgot, setForgot] = useState(false);
  const urlTab = useSyncExternalStore(noop, () => (location.search.includes("tab=daftar") ? "daftar" : "masuk"), () => "masuk" as const);
  const active = tab ?? urlTab;
  const pick = (t: "masuk" | "daftar") => {
    setTab(t);
    setCode(null);
    setForgot(false);
    setErr("");
    setInfo("");
  };

  // dari /auth/callback; dibaca di klien agar halaman tetap statis (server snapshot = kosong)
  const callbackFailed = useSyncExternalStore(noop, () => location.search.includes("konfirmasi=gagal"), () => false);
  const notice = info || (callbackFailed ? "Link konfirmasi sudah dipakai, kedaluwarsa, atau dibuka di browser lain. Silakan masuk dengan email & kata sandi Anda." : "");

  async function run(fn: () => Promise<unknown>, to: string, email?: string) {
    setBusy(true);
    setErr("");
    setInfo("");
    try {
      const res = (await fn()) as { next?: string; confirm?: boolean; email?: string } | undefined;
      if (res?.confirm) {
        setCode({ kind: "signup", email: res.email ?? email ?? "", until: cooldownUntil() });
        return;
      }
      router.push(res?.next ?? to);
      router.refresh();
    } catch (e) {
      // login dengan email yang belum diverifikasi → langsung ke langkah kode (bisa kirim ulang)
      if (e instanceof ApiError && e.body.code === "EMAIL_NOT_CONFIRMED" && email) setCode({ kind: "signup", email, until: 0 });
      else setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function requestReset(email: string) {
    setBusy(true);
    setErr("");
    setInfo("");
    try {
      await api("/api/auth", { body: { action: "reset_request", email } });
      setCode({ kind: "reset", email: email.trim().toLowerCase(), until: cooldownUntil() });
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const title = code ? (code.kind === "reset" ? "Atur Ulang Kata Sandi" : "Verifikasi Email") : forgot ? "Lupa Kata Sandi" : active === "daftar" ? "Daftar TRACE POS" : "Masuk ke TRACE POS";

  return (
    <div className="anim-fade-up w-full max-w-md rounded-2xl border border-pos-line bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold">{supabase ? title : "Masuk ke TRACE POS"}</h1>
      <p className="mt-1 text-sm text-pos-muted">Kasir & backoffice untuk usaha F&B dan Retail.</p>

      {supabase ? (
        <>
          <div role="tablist" aria-label="Masuk atau daftar" className="mt-5 grid grid-cols-2 rounded-lg bg-pos-bg p-1 text-sm font-semibold">
            {(["masuk", "daftar"] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                id={`tab-${t}`}
                aria-selected={active === t}
                aria-controls="auth-panel"
                onClick={() => pick(t)}
                className={`min-h-11 rounded-md transition-colors duration-150 ${active === t ? "bg-white text-pos-ink shadow-sm" : "text-pos-muted hover:text-pos-ink"}`}
              >
                {t === "masuk" ? "Masuk" : "Daftar Akun Baru"}
              </button>
            ))}
          </div>
          {code ? (
            <CodeStep key={`${code.kind}-${code.email}`} target={code} onBack={() => setCode(null)} />
          ) : forgot ? (
            <form
              className="mt-4 space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                requestReset(String(new FormData(e.currentTarget).get("email")));
              }}
            >
              <p className="text-sm text-pos-muted">Masukkan email akun Anda. Kami kirim kode 6 digit untuk membuat kata sandi baru.</p>
              <label className="block text-sm font-medium">
                Email
                <input name="email" type="email" required autoComplete="email" autoFocus className={INPUT} />
              </label>
              <button disabled={busy} className="min-h-12 w-full rounded-lg bg-pos-accent font-semibold text-white transition-[transform,background-color] duration-150 ease-out hover:bg-pos-accent-hover active:scale-[0.98] disabled:opacity-50">
                {busy ? "Memproses…" : "Kirim Kode Reset"}
              </button>
              <button type="button" onClick={() => setForgot(false)} className="min-h-11 text-sm text-pos-muted hover:text-pos-ink hover:underline">
                ← Kembali ke Masuk
              </button>
            </form>
          ) : (
          <form
            key={active}
            id="auth-panel"
            role="tabpanel"
            aria-labelledby={`tab-${active}`}
            className="mt-4 space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              const f = Object.fromEntries(new FormData(e.currentTarget));
              run(() => api("/api/auth", { body: { action: active === "daftar" ? "signup" : "login", ...f } }), "/dashboard", String(f.email));
            }}
          >
            {active === "daftar" && (
              <label className="block text-sm font-medium">
                Nama Lengkap
                <input name="name" required minLength={2} maxLength={120} autoComplete="name" className={INPUT} />
              </label>
            )}
            <label className="block text-sm font-medium">
              Email
              <input name="email" type="email" required autoComplete="email" className={INPUT} />
            </label>
            <div className="text-sm font-medium">
              <label htmlFor="password">Kata Sandi</label>
              <span className="relative mt-1 block">
                <input
                  id="password"
                  name="password"
                  type={showPw ? "text" : "password"}
                  required
                  minLength={8}
                  aria-describedby={active === "daftar" ? "pw-hint" : undefined}
                  autoComplete={active === "daftar" ? "new-password" : "current-password"}
                  className={`${INPUT} mt-0 pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  aria-label={showPw ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  aria-pressed={showPw}
                  className="absolute inset-y-0 right-0 grid w-11 place-items-center text-pos-muted hover:text-pos-ink"
                >
                  {showPw ? <EyeOff className="h-5 w-5" aria-hidden /> : <Eye className="h-5 w-5" aria-hidden />}
                </button>
              </span>
              {active === "daftar" && <span id="pw-hint" className="mt-1 block text-xs font-normal text-pos-muted">Minimal 8 karakter.</span>}
              {active === "masuk" && (
                <button type="button" onClick={() => { setForgot(true); setErr(""); setInfo(""); }} className="mt-1 min-h-11 text-sm font-semibold text-pos-accent hover:underline">
                  Lupa kata sandi?
                </button>
              )}
            </div>
            <button disabled={busy} className="min-h-12 w-full rounded-lg bg-pos-accent font-semibold text-white transition-[transform,background-color] duration-150 ease-out hover:bg-pos-accent-hover active:scale-[0.98] disabled:opacity-50">
              {busy ? "Memproses…" : active === "daftar" ? "Buat Akun Gratis" : "Masuk"}
            </button>
          </form>
          )}
        </>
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
        {!supabase ? (
          <>Usaha baru? <Link href="/onboarding" className="font-semibold text-pos-accent">Buat bisnis</Link></>
        ) : active === "masuk" ? (
          <>Belum punya akun? <button type="button" onClick={() => pick("daftar")} className="font-semibold text-pos-accent hover:underline">Daftar</button></>
        ) : (
          <>Sudah punya akun? <button type="button" onClick={() => pick("masuk")} className="font-semibold text-pos-accent hover:underline">Masuk</button></>
        )}
        {" · "}<Link href="/" className="hover:underline">Kembali ke situs</Link>
      </p>
    </div>
  );
}
