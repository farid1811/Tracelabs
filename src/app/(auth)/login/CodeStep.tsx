"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/client-api";
import { RESEND_COOLDOWN_S, cooldownUntil, secondsLeft } from "@/lib/otp";

export type CodeTarget = { kind: "signup" | "reset"; email: string; until: number };

const INPUT = "mt-1 w-full rounded-lg border border-pos-line px-3 py-2.5 transition-colors duration-150 focus:border-pos-accent";

/** Langkah kode OTP 6 digit: verifikasi pendaftaran atau atur ulang kata sandi. until 0 = belum ada kode terkirim. */
export function CodeStep({ target, onBack }: { target: CodeTarget; onBack: () => void }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [info, setInfo] = useState("");
  const [until, setUntil] = useState(target.until);
  const [left, setLeft] = useState(target.until ? RESEND_COOLDOWN_S : 0);
  const reset = target.kind === "reset";

  useEffect(() => {
    if (!left) return;
    const t = setTimeout(() => setLeft(secondsLeft(until, Date.now())), 1000);
    return () => clearTimeout(t);
  }, [left, until]);

  async function send(fn: () => Promise<unknown>) {
    setBusy(true);
    setErr("");
    setInfo("");
    try {
      return await fn();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    const ok = await send(() => api("/api/auth", { body: { action: reset ? "reset_request" : "resend", email: target.email } }));
    if (!ok) return;
    setUntil(cooldownUntil());
    setLeft(RESEND_COOLDOWN_S);
    setCode("");
    setInfo("Kode baru sudah dikirim. Kode lama tidak berlaku lagi.");
  }

  return (
    <form
      className="mt-4 space-y-3"
      onSubmit={async (e) => {
        e.preventDefault();
        const password = reset ? String(new FormData(e.currentTarget).get("password")) : undefined;
        const res = (await send(() => api("/api/auth", { body: { action: reset ? "reset_confirm" : "verify", email: target.email, token: code, password } }))) as { next?: string } | undefined;
        if (!res) return;
        router.push(res.next ?? "/onboarding");
        router.refresh();
      }}
    >
      <p className="text-sm text-pos-muted">
        {target.until ? "Kami mengirim kode 6 digit ke " : "Masukkan kode 6 digit yang dikirim ke "}
        <b className="break-all text-pos-ink">{target.email}</b>. Cek juga folder Spam/Promosi.
        {!target.until && " Belum menerima kode? Tekan Kirim Ulang Kode."}
      </p>
      <label className="block text-sm font-medium">
        Kode verifikasi
        <input
          name="token"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          inputMode="numeric"
          autoComplete="one-time-code"
          required
          autoFocus
          placeholder="••••••"
          className={`${INPUT} text-center text-2xl font-bold tracking-[0.5em] tabular-nums`}
        />
      </label>
      {reset && (
        <label className="block text-sm font-medium">
          Kata sandi baru
          <input name="password" type="password" required minLength={8} autoComplete="new-password" aria-describedby="new-pw-hint" className={INPUT} />
          <span id="new-pw-hint" className="mt-1 block text-xs font-normal text-pos-muted">Minimal 8 karakter.</span>
        </label>
      )}
      <button disabled={busy || code.length !== 6} className="min-h-12 w-full rounded-lg bg-pos-accent font-semibold text-white transition-[transform,background-color] duration-150 ease-out hover:bg-pos-accent-hover active:scale-[0.98] disabled:opacity-50">
        {busy ? "Memproses…" : reset ? "Simpan Kata Sandi Baru" : "Verifikasi & Lanjutkan"}
      </button>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <button type="button" onClick={onBack} className="min-h-11 text-pos-muted hover:text-pos-ink hover:underline">
          ← Ganti email
        </button>
        <button type="button" onClick={resend} disabled={busy || left > 0} className="min-h-11 font-semibold text-pos-accent hover:underline disabled:text-pos-muted disabled:no-underline">
          {left > 0 ? `Kirim ulang dalam ${left} dtk` : "Kirim Ulang Kode"}
        </button>
      </div>
      {info && <p role="status" className="rounded-lg bg-blue-50 p-3 text-sm text-blue-900">{info}</p>}
      {err && <p role="alert" className="text-sm text-pos-bad">{err}</p>}
    </form>
  );
}
