"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { FeatureGate, useFeature } from "@/components/app/plan";
import { api } from "@/lib/client-api";
import { staleGuard } from "@/lib/stale-guard";

type Ticket = {
  id: string; number: string; order_type: string; table: string | null; kitchen_status: "new" | "cooking" | "ready"; created_at: string;
  items: { name: string; qty: number; modifiers: string[]; note: string | null }[];
};
const NEXT = { new: "cooking", cooking: "ready", ready: "served" } as const;
const ACTION = { new: "Mulai", cooking: "Siap", ready: "Sajikan" } as const;
const LABEL = { dine_in: "Dine-in", takeaway: "Takeaway", delivery: "Delivery" } as Record<string, string>;

export function KdsBoard({ outlets }: { outlets: { id: string; name: string }[] }) {
  const ok = useFeature("kds");
  const [outlet, setOutlet] = useState(outlets[0]?.id ?? "");
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const [err, setErr] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [guard] = useState(staleGuard);

  useEffect(() => {
    if (!ok) return;
    // shortcut: polling 1,5 detik (memenuhi target < 2 detik); ganti ke Supabase Realtime bila beban server jadi masalah.
    const load = () => {
      const s = guard.begin();
      api<Ticket[]>(`/api/kds?outlet=${outlet}`).then((t) => {
        if (!guard.fresh(s)) return; // data lama: jangan timpa status yang baru diketuk
        setTickets(t); setErr(""); setNow(Date.now()); setLoaded(true);
      }, (e) => setErr(e.message));
    };
    load();
    const t = setInterval(load, 1500);
    return () => clearInterval(t);
  }, [ok, outlet, guard]);

  async function advance(t: Ticket) {
    setTickets((xs) => xs.map((x) => (x.id === t.id ? { ...x, kitchen_status: NEXT[t.kitchen_status] as Ticket["kitchen_status"] } : x)).filter((x) => (x.kitchen_status as string) !== "served"));
    await guard.write(() => api("/api/kds", { body: { id: t.id, kitchen_status: NEXT[t.kitchen_status] } })).catch((e) => setErr(e.message));
  }

  return (
    <div className="min-h-screen bg-pos-ink2 text-white">
      <header className="flex h-14 items-center gap-3 bg-pos-ink px-4">
        <Link href="/dashboard" className="rounded-lg p-2 hover:bg-pos-ink2" aria-label="Kembali"><ArrowLeft className="h-5 w-5" /></Link>
        <h1 className="font-bold">Dapur</h1>
        <select aria-label="Outlet" value={outlet} onChange={(e) => setOutlet(e.target.value)} className="rounded bg-pos-ink2 px-2 py-1 text-sm">
          {outlets.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
        </select>
        <span className="ml-auto text-sm text-slate-300 tabular-nums">{tickets.length} pesanan</span>
      </header>
      {err && <p role="alert" className="bg-red-600 px-4 py-2 text-sm">{err}</p>}
      <main className="p-4">
        <FeatureGate feature="kds">
          {!loaded && !err ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-busy="true" aria-label="Memuat pesanan">
              {[0, 1, 2].map((i) => <div key={i} className="h-48 animate-pulse rounded-xl bg-pos-ink/60" />)}
            </div>
          ) : tickets.length === 0 ? <p className="mt-20 text-center text-slate-400">Belum ada pesanan.</p> : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {tickets.map((t) => {
                const mins = Math.floor((now - new Date(t.created_at).getTime()) / 60000);
                const tone = mins >= 20 ? "bg-pos-bad" : mins >= 10 ? "bg-pos-warn" : "bg-pos-ok";
                return (
                  <article key={t.id} className="anim-fade-up flex flex-col overflow-hidden rounded-xl bg-white text-pos-ink">
                    <div className={`flex items-center justify-between px-3 py-2 text-white ${tone}`}>
                      <b>{t.table ?? LABEL[t.order_type]} · #{t.number.slice(0, 4)}</b>
                      <span className="tabular-nums">{mins} mnt</span>
                    </div>
                    <ul className="flex-1 space-y-2 p-3">
                      {t.items.map((i, k) => (
                        <li key={k}>
                          <p className="text-lg font-bold"><span className="tabular-nums">{i.qty}×</span> {i.name}</p>
                          {i.modifiers.length > 0 && <p className="text-sm text-pos-muted">+ {i.modifiers.join(", ")}</p>}
                          {i.note && <p className="text-sm font-semibold text-pos-bad">⚠ {i.note}</p>}
                        </li>
                      ))}
                    </ul>
                    <button type="button" onClick={() => advance(t)} className={`min-h-14 text-lg font-bold text-white transition-[filter,transform] duration-150 ease-out hover:brightness-110 active:scale-[0.99] ${t.kitchen_status === "new" ? "bg-pos-accent" : t.kitchen_status === "cooking" ? "bg-pos-warn" : "bg-pos-ok"}`}>
                      {t.kitchen_status === "cooking" ? "Sedang dimasak · " : t.kitchen_status === "ready" ? "Siap · " : ""}{ACTION[t.kitchen_status]}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </FeatureGate>
      </main>
    </div>
  );
}
