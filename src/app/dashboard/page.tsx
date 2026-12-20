import Link from "next/link";
import { ReportsView } from "@/components/app/ReportsView";
import { can } from "@/lib/permissions";
import { getSession } from "@/lib/data/session";
import { PLAN_CONFIG, QUOTAS, QUOTA_LABELS } from "@/lib/entitlements/plans";
import { countQuota } from "@/lib/entitlements/server";

export default async function DashboardPage() {
  const s = (await getSession())!;
  const usage = await Promise.all(QUOTAS.map(async (q) => [q, await countQuota(s, q)] as const));
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Halo, {s.business.name}</h1>
        <p className="text-sm text-pos-muted">Paket {PLAN_CONFIG[s.plan].label}</p>
      </div>
      {can(s.user, "reports") && <ReportsView compact />}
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
                  <div className={`h-1.5 rounded ${pct >= 100 ? "bg-pos-bad" : pct >= 80 ? "bg-pos-warn" : "bg-pos-ok"}`} style={{ width: `${pct}%` }} />
                </div>
              )}
            </div>
          );
        })}
      </section>
      <Link href="/pos" className="inline-flex min-h-12 items-center rounded-lg bg-pos-accent px-5 font-semibold text-white">Buka Kasir</Link>
    </div>
  );
}
