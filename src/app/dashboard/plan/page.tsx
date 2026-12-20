import { PlanBadge, PlanTable } from "@/components/app/plan";
import { getSession } from "@/lib/data/session";
import { PLAN_CONFIG, QUOTAS, QUOTA_LABELS, isTrialExpired } from "@/lib/entitlements/plans";
import { countQuota } from "@/lib/entitlements/server";
import { PlanPicker } from "./PlanPicker";

export default async function PlanPage() {
  const s = (await getSession())!;
  const usage = await Promise.all(QUOTAS.map(async (q) => [q, await countQuota(s, q)] as const));
  const sub = s.subscription;
  const expired = sub && isTrialExpired(sub, new Date());
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Paket Langganan</h1>
      <section className="rounded-xl border border-pos-line bg-white p-5">
        <div className="flex flex-wrap items-center gap-3">
          <PlanBadge plan={s.plan} />
          {s.plan === "trial" && sub?.trial_ends_at && (
            <span className={`text-sm ${expired ? "font-semibold text-pos-bad" : "text-pos-muted"}`}>
              {expired ? "Trial sudah berakhir" : `Trial berakhir ${new Date(sub.trial_ends_at).toLocaleDateString("id-ID", { dateStyle: "long" })}`}
            </span>
          )}
        </div>
        <dl className="mt-4 grid gap-4 sm:grid-cols-4">
          {usage.map(([q, used]) => (
            <div key={q}>
              <dt className="text-xs text-pos-muted">{QUOTA_LABELS[q]}</dt>
              <dd className="text-lg font-bold tabular-nums">{used} / {PLAN_CONFIG[s.plan].limits[q] ?? "∞"}</dd>
            </div>
          ))}
        </dl>
      </section>
      {s.mode === "demo" ? <PlanPicker current={s.plan} /> : <PlanTable current={s.plan} />}
    </div>
  );
}
