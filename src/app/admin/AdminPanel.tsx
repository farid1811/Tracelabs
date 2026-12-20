"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/client-api";
import { PLAN_CONFIG, PLANS, type Plan } from "@/lib/entitlements/plans";
import { formatRupiah } from "@/lib/money";

type Biz = { id: string; name: string; mode: string; is_dummy: boolean; owner_email: string | null; plan: Plan | null; trial_ends_at: string | null; current_period_end: string | null; orders: number };
type Data = { overview: { businesses: number; users: number; orders: number; gmv: number; plans: Partial<Record<Plan, number>> }; businesses: Biz[] };
type Account = { email: string; password: string; name: string };

const date = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "—");

export function AdminPanel() {
  const [d, setD] = useState<Data | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [accounts, setAccounts] = useState<Account[] | null>(null);

  const load = useCallback(async () => {
    try {
      setD(await api<Data>("/api/admin"));
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    }
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- muat data saat halaman dibuka
    load();
  }, [load]);

  async function run(fn: () => Promise<unknown>, ok: string) {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
      setMsg({ ok: true, text: ok });
      await load();
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }

  const stats = d && [
    ["Bisnis", d.overview.businesses],
    ["Pengguna", d.overview.users],
    ["Transaksi", d.overview.orders],
    ["Total penjualan", formatRupiah(d.overview.gmv)],
  ];

  return (
    <div className="mt-6 space-y-6">
      {msg && <p role={msg.ok ? "status" : "alert"} className={`rounded-lg p-3 text-sm ${msg.ok ? "bg-green-50 text-green-900" : "bg-red-50 text-pos-bad"}`}>{msg.text}</p>}

      {stats && (
        <section aria-label="Statistik platform" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map(([k, v]) => (
            <div key={k} className="rounded-xl border border-pos-line bg-white p-4">
              <p className="text-xs text-pos-muted">{k}</p>
              <p className="mt-1 text-xl font-bold tabular-nums">{v}</p>
            </div>
          ))}
        </section>
      )}

      {d && (
        <section aria-labelledby="dist" className="rounded-xl border border-pos-line bg-white p-4">
          <h2 id="dist" className="font-semibold">Distribusi paket</h2>
          <ul className="mt-3 space-y-2">
            {PLANS.map((p) => {
              const n = d.overview.plans[p] ?? 0;
              const pct = d.overview.businesses ? Math.round((n / d.overview.businesses) * 100) : 0;
              return (
                <li key={p} className="grid grid-cols-[6rem_1fr_3rem] items-center gap-2 text-sm">
                  <span>{PLAN_CONFIG[p].label}</span>
                  <span className="h-2 rounded bg-pos-bg"><span className="block h-2 rounded bg-pos-accent" style={{ width: `${pct}%` }} /></span>
                  <span className="text-right tabular-nums">{n}</span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section aria-labelledby="dummy" className="rounded-xl border border-pos-line bg-white p-4">
        <h2 id="dummy" className="font-semibold">Data dummy</h2>
        <p className="mt-1 text-sm text-pos-muted">2 bisnis contoh (F&B &amp; Retail) lengkap dengan produk, stok, resep, rekening, member, promo dan riwayat transaksi 14 hari. Mengisi ulang akan mengganti dummy lama.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" disabled={busy} className="min-h-11 rounded-lg bg-pos-accent px-4 font-semibold text-white disabled:opacity-50"
            onClick={() => confirm("Isi data dummy? Data dummy lama akan diganti.") && run(async () => setAccounts((await api<{ accounts: Account[] }>("/api/admin/dummy", { method: "POST" })).accounts), "Data dummy berhasil diisi.")}>
            Isi Data Dummy
          </button>
          <button type="button" disabled={busy} className="min-h-11 rounded-lg border border-red-200 px-4 font-semibold text-pos-bad hover:bg-red-50 disabled:opacity-50"
            onClick={() => confirm("Hapus semua bisnis & akun dummy? Tidak bisa dibatalkan.") && run(async () => { await api("/api/admin/dummy", { method: "DELETE" }); setAccounts(null); }, "Data dummy dihapus.")}>
            Bersihkan Data Dummy
          </button>
        </div>
        {accounts && (
          <div className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
            <p className="font-semibold">Catat sekarang: sandi hanya ditampilkan sekali.</p>
            <ul className="mt-2 space-y-1 font-mono text-xs">
              {accounts.map((a) => <li key={a.email} className="break-all">{a.email} · {a.password}</li>)}
            </ul>
          </div>
        )}
      </section>

      <section aria-labelledby="biz" className="rounded-xl border border-pos-line bg-white p-4">
        <h2 id="biz" className="font-semibold">Bisnis</h2>
        <div className="relative mt-3 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="text-xs text-pos-muted">
              <tr><th className="py-2">Bisnis</th><th>Pemilik</th><th>Transaksi</th><th>Aktif sampai</th><th>Paket</th><th>Perpanjang</th></tr>
            </thead>
            <tbody>
              {d?.businesses.map((b) => (
                <tr key={b.id} className="border-t border-pos-line">
                  <td className="py-2 pr-2">
                    <span className="font-medium">{b.name}</span>{" "}
                    <span className="text-xs text-pos-muted">{b.mode === "fnb" ? "F&B" : "Retail"}</span>
                    {b.is_dummy && <span className="ml-1 rounded bg-amber-100 px-1.5 text-xs text-amber-900">dummy</span>}
                  </td>
                  <td className="pr-2 break-all">{b.owner_email ?? "—"}</td>
                  <td className="tabular-nums">{b.orders}</td>
                  <td>{date(b.plan === "trial" ? b.trial_ends_at : b.current_period_end)}</td>
                  <td>
                    <select aria-label={`Paket ${b.name}`} value={b.plan ?? ""} disabled={busy} className="min-h-10 rounded-lg border border-pos-line bg-white px-2"
                      onChange={(e) => run(() => api("/api/admin/plan", { body: { business: b.id, plan: e.target.value, days: 0 } }), `Paket ${b.name} diubah ke ${PLAN_CONFIG[e.target.value as Plan].label}.`)}>
                      {PLANS.map((p) => <option key={p} value={p}>{PLAN_CONFIG[p].label}</option>)}
                    </select>
                  </td>
                  <td>
                    <div className="flex gap-1">
                      {[30, 365].map((n) => (
                        <button key={n} type="button" disabled={busy || !b.plan} className="min-h-10 rounded-lg border border-pos-line px-2 text-xs font-semibold hover:border-pos-accent disabled:opacity-50"
                          onClick={() => run(() => api("/api/admin/plan", { body: { business: b.id, plan: b.plan, days: n } }), `${b.name} diperpanjang ${n} hari.`)}>
                          +{n === 30 ? "30 hari" : "1 tahun"}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {d && !d.businesses.length && <p className="py-4 text-center text-sm text-pos-muted">Belum ada bisnis.</p>}
        </div>
      </section>
    </div>
  );
}
