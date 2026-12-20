"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Coffee, ShoppingBasket } from "lucide-react";
import { api } from "@/lib/client-api";
import { TEMPLATES } from "@/lib/data/templates";

const MODES = [
  { id: "fnb", title: "F&B", desc: "Kafe, restoran, warung makan: meja, open bill, modifier, dapur & resep.", icon: Coffee },
  { id: "retail", title: "Retail", desc: "Toko, minimarket, fashion: scan barcode, varian SKU, harga grosir.", icon: ShoppingBasket },
] as const;

export function OnboardingForm() {
  const router = useRouter();
  const [mode, setMode] = useState<"fnb" | "retail">("fnb");
  const [template, setTemplate] = useState<string>("kopi");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="anim-fade-up w-full max-w-xl rounded-2xl border border-pos-line bg-white p-6 shadow-sm"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        setBusy(true);
        setErr("");
        try {
          await api("/api/onboarding", { body: { name: f.get("name"), outletName: f.get("outlet") || undefined, mode, template: template || undefined } });
          router.push("/dashboard");
          router.refresh();
        } catch (e) {
          setErr((e as Error).message);
          setBusy(false);
        }
      }}
    >
      <h1 className="text-2xl font-bold">Siapkan bisnis Anda</h1>
      <p className="mt-1 text-sm text-pos-muted">Coba gratis 14 hari, tanpa kartu kredit. Mode bisa diatur ulang per outlet nanti.</p>
      <label className="mt-6 block text-sm font-medium">
        Nama bisnis
        <input name="name" required minLength={2} maxLength={120} placeholder="mis. Warung Bu Sari" className="mt-1 w-full rounded-lg border border-pos-line px-3 py-2.5 transition-colors duration-150 focus:border-pos-accent" />
      </label>
      <label className="mt-3 block text-sm font-medium">
        Nama outlet pertama <span className="font-normal text-pos-muted">(opsional)</span>
        <input name="outlet" maxLength={120} className="mt-1 w-full rounded-lg border border-pos-line px-3 py-2.5 transition-colors duration-150 focus:border-pos-accent" />
      </label>
      <fieldset className="mt-5">
        <legend className="text-sm font-medium">Jenis usaha</legend>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          {MODES.map((m) => (
            <label key={m.id} className={`cursor-pointer rounded-xl border-2 p-4 transition-colors duration-150 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-pos-accent ${mode === m.id ? "border-pos-accent bg-blue-50" : "border-pos-line hover:border-slate-300"}`}>
              <input type="radio" name="mode" value={m.id} checked={mode === m.id} onChange={() => { setMode(m.id); setTemplate(TEMPLATES.find((t) => t.mode === m.id)?.id ?? ""); }} className="sr-only" />
              <m.icon className="h-7 w-7 text-pos-accent" aria-hidden />
              <span className="mt-2 block font-semibold">{m.title}</span>
              <span className="mt-1 block text-xs text-pos-muted">{m.desc}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-5">
        <legend className="text-sm font-medium">Isi menu/produk contoh?</legend>
        <p className="text-xs text-pos-muted">Langsung siap jualan. Harga & nama bisa diubah atau dihapus nanti.</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {[...TEMPLATES.filter((t) => t.mode === mode), { id: "", label: "Mulai kosong", desc: "Saya isi produk sendiri" }].map((t) => (
            <label key={t.id || "kosong"} className={`cursor-pointer rounded-xl border-2 p-3 text-sm transition-colors duration-150 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-pos-accent ${template === t.id ? "border-pos-accent bg-blue-50" : "border-pos-line hover:border-slate-300"}`}>
              <input type="radio" name="template" value={t.id} checked={template === t.id} onChange={() => setTemplate(t.id)} className="sr-only" />
              <span className="block font-semibold">{t.label}</span>
              <span className="mt-0.5 block text-xs text-pos-muted">{t.desc}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {err && <p role="alert" className="mt-3 text-sm text-pos-bad">{err}</p>}
      <button disabled={busy} className="mt-6 min-h-12 w-full rounded-lg bg-pos-accent font-semibold text-white transition-[transform,background-color] duration-150 ease-out hover:bg-pos-accent-hover active:scale-[0.99] disabled:opacity-50">
        {busy ? "Menyiapkan…" : "Mulai Coba Gratis"}
      </button>
    </form>
  );
}
