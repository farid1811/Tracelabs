import Link from "next/link";
import { AlertTriangle, BarChart3, CheckCircle2, Circle, Clock, MessageCircle, PackagePlus, ShieldAlert, ShoppingCart, TrendingDown, TrendingUp } from "lucide-react";
import { ReportsView } from "@/components/app/ReportsView";
import { can } from "@/lib/permissions";
import { dashboardSummary } from "@/lib/data/dashboard";
import { getSession } from "@/lib/data/session";
import { PLAN_CONFIG, QUOTAS, QUOTA_LABELS, hasFeature } from "@/lib/entitlements/plans";
import { countQuota } from "@/lib/entitlements/server";
import { digestText } from "@/lib/data/insights";
import { formatRupiah } from "@/lib/money";
import { waLink } from "@/lib/pos/receipt";

export default async function DashboardPage() {
  const s = (await getSession())!;
  const [usage, d] = await Promise.all([Promise.all(QUOTAS.map(async (q) => [q, await countQuota(s, q)] as const)), dashboardSummary(s)]);
  const reports = can(s.user, "reports");
  const todo = d.checklist.filter((c) => !c.done).length;
  const actions = [
    { href: "/pos", label: "Buka Kasir", icon: ShoppingCart, primary: true },
    { href: "/dashboard/products", label: "Tambah Produk", icon: PackagePlus },
    ...(hasFeature(s.plan, "shift") ? [{ href: "/pos?panel=shift", label: d.shiftOpen ? "Tutup Shift" : "Buka Shift", icon: Clock }] : []),
    { href: "/dashboard/reports", label: "Lihat Laporan", icon: BarChart3 },
  ];
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Halo, {s.business.name}</h1>
        <p className="text-sm text-pos-muted">Paket {PLAN_CONFIG[s.plan].label}</p>
      </div>

      <nav aria-label="Aksi cepat" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {actions.map((a) => (
          <Link key={a.label} href={a.href}
            className={`flex min-h-12 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors duration-150 ${a.primary ? "bg-pos-accent text-white hover:bg-pos-accent-hover" : "border border-pos-line bg-white hover:border-pos-accent"}`}>
            <a.icon className="h-4 w-4 shrink-0" aria-hidden /> {a.label}
          </Link>
        ))}
      </nav>

      {todo > 0 && (
        <section aria-labelledby="mulai" className="rounded-xl border border-pos-line bg-white p-4">
          <h2 id="mulai" className="font-semibold">Mulai cepat <span className="font-normal text-pos-muted">· {3 - todo}/3 selesai</span></h2>
          <ol className="mt-3 space-y-1">
            {d.checklist.map((c) => (
              <li key={c.label}>
                <Link href={c.href} className="flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm hover:bg-pos-bg">
                  {c.done ? <CheckCircle2 className="h-5 w-5 shrink-0 text-pos-ok" aria-hidden /> : <Circle className="h-5 w-5 shrink-0 text-slate-300" aria-hidden />}
                  <span className={c.done ? "text-pos-muted line-through" : "font-medium"}>{c.label}</span>
                  <span className="sr-only">{c.done ? "(selesai)" : "(belum)"}</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}

      {reports && (
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Ringkasan hari ini">
          <Kpi label="Penjualan hari ini" value={formatRupiah(d.today.revenue)} change={d.trend.revenue} />
          <Kpi label="Jumlah transaksi" value={String(d.today.count)} change={d.trend.count} />
          <Kpi label="Rata-rata belanja" value={formatRupiah(d.today.avg)} change={d.trend.avg} />
          {d.lowStock === null ? (
            <Link href="/dashboard/plan" className="rounded-xl border border-pos-line bg-white p-4 transition-colors duration-150 hover:border-pos-accent">
              <p className="text-xs text-pos-muted">Stok menipis</p>
              <p className="mt-1 text-sm font-semibold">Pantau stok tersedia mulai paket UMKM</p>
              <p className="mt-1 text-xs font-semibold text-pos-accent">Lihat paket →</p>
            </Link>
          ) : (
            <Link href="/dashboard/inventory" className={`rounded-xl border p-4 transition-colors duration-150 ${d.lowStock ? "border-amber-300 bg-amber-50 hover:border-amber-400" : "border-pos-line bg-white hover:border-pos-accent"}`}>
              <p className="flex items-center gap-1 text-xs text-pos-muted">{d.lowStock > 0 && <AlertTriangle className="h-3.5 w-3.5 text-amber-600" aria-hidden />} Stok menipis</p>
              <p className="mt-1 text-xl font-bold tabular-nums">{d.lowStock} <span className="text-sm font-normal text-pos-muted">produk</span></p>
              <p className="mt-1 text-xs font-semibold text-pos-accent">{d.lowStock ? "Cek & restok →" : "Lihat stok →"}</p>
            </Link>
          )}
        </section>
      )}

      {reports && (
        <div className="grid gap-3 lg:grid-cols-2">
          <section aria-labelledby="penjaga" className={`rounded-xl border p-4 ${d.alerts.length ? "border-amber-300 bg-amber-50" : "border-pos-line bg-white"}`}>
            <h2 id="penjaga" className="flex items-center gap-2 font-semibold"><ShieldAlert className="h-5 w-5 text-amber-600" aria-hidden /> Penjaga Kasir</h2>
            {d.alerts.length ? (
              <ul className="mt-2 space-y-1 text-sm">
                {d.alerts.map((a, i) => <li key={i}><b>{a.cashier}</b>: {a.text}</li>)}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-pos-muted">Aman. Tidak ada pembatalan, diskon manual, atau selisih kas yang tidak biasa hari ini.</p>
            )}
            {d.alerts.length > 0 && <Link href="/dashboard/transactions" className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-pos-accent">Cek transaksi →</Link>}
          </section>
          <section aria-labelledby="malam" className="rounded-xl border border-pos-line bg-white p-4">
            <h2 id="malam" className="font-semibold">Laporan hari ini</h2>
            <p className="mt-2 whitespace-pre-line text-sm text-pos-ink">{digestText(d.digest).split("\n").slice(1).join("\n")}</p>
            <a href={waLink(null, digestText(d.digest))} target="_blank" rel="noopener noreferrer"
              className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#177a42] px-4 text-sm font-semibold text-white hover:bg-[#12603a]">
              <MessageCircle className="h-4 w-4" aria-hidden /> Kirim ke WhatsApp
            </a>
          </section>
        </div>
      )}

      {reports && <ReportsView compact />}
      <h2 className="text-sm font-semibold uppercase tracking-wide text-pos-muted">Pemakaian paket</h2>
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Pemakaian kuota">
        {usage.map(([q, used]) => {
          const limit = PLAN_CONFIG[s.plan].limits[q];
          const pct = limit ? Math.min(100, Math.round((used / limit) * 100)) : 0;
          return (
            <div key={q} className="rounded-xl border border-pos-line bg-white p-4">
              <p className="text-xs text-pos-muted">{QUOTA_LABELS[q]}</p>
              <p className="mt-1 text-xl font-bold tabular-nums">
                {used} <span className="text-sm font-normal text-pos-muted">/ {limit ?? "∞"}</span>
              </p>
              {limit && (
                <div className="mt-2 h-1.5 rounded bg-pos-bg">
                  <div className={`h-1.5 rounded ${used > limit ? "bg-pos-bad" : pct >= 80 ? "bg-pos-warn" : "bg-pos-ok"}`} style={{ width: `${pct}%` }} />
                </div>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
}

function Kpi({ label, value, change }: { label: string; value: string; change: number | null }) {
  const up = (change ?? 0) >= 0;
  const Icon = up ? TrendingUp : TrendingDown;
  return (
    <div className="rounded-xl border border-pos-line bg-white p-4">
      <p className="text-xs text-pos-muted">{label}</p>
      <p className="mt-1 text-xl font-bold tabular-nums">{value}</p>
      <p className={`mt-1 flex items-center gap-1 text-xs ${change === null ? "text-pos-muted" : up ? "text-pos-ok" : "text-pos-bad"}`}>
        {change === null ? "Belum ada data kemarin" : <><Icon className="h-3.5 w-3.5" aria-hidden /> {up ? "+" : ""}{change}% dari kemarin</>}
      </p>
    </div>
  );
}
