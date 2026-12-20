"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Lock, X } from "lucide-react";
import { PLAN_EVENT, api } from "@/lib/client-api";
import {
  FEATURE_LABELS,
  PLANS,
  PLAN_CONFIG,
  QUOTA_LABELS,
  QUOTAS,
  hasFeature,
  minPlanFor,
  type Feature,
  type Plan,
} from "@/lib/entitlements/plans";
import { formatRupiah } from "@/lib/money";
import { contactHref, contactVia } from "@/lib/contact";

type PlanCtx = { plan: Plan; mode: "fnb" | "retail"; demo: boolean; businessName: string; businessId?: string };
const Ctx = createContext<PlanCtx>({ plan: "trial", mode: "fnb", demo: false, businessName: "" });

export const usePlan = () => useContext(Ctx);
export const useFeature = (f: Feature) => hasFeature(useContext(Ctx).plan, f);

export function openUpgrade(feature?: Feature) {
  window.dispatchEvent(new CustomEvent(PLAN_EVENT, { detail: { feature, requiredPlan: feature ? minPlanFor(feature) : "growing" } }));
}

export function PlanBadge({ plan }: { plan: Plan }) {
  const tone = plan === "enterprise" ? "bg-pos-ink text-white" : plan === "growing" ? "bg-pos-accent text-white" : "bg-slate-200 text-pos-ink";
  return <span className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${tone}`}>{PLAN_CONFIG[plan].label}</span>;
}

/** Render children bila paket punya fitur; jika tidak, tampilkan versi terkunci yang membuka modal upgrade. */
export function FeatureGate({ feature, children, fallback }: { feature: Feature; children: ReactNode; fallback?: ReactNode }) {
  const ok = useFeature(feature);
  if (ok) return <>{children}</>;
  if (fallback !== undefined) return <>{fallback}</>;
  return (
    <button
      type="button"
      onClick={() => openUpgrade(feature)}
      className="w-full rounded-xl border border-dashed border-pos-line bg-white p-8 text-center hover:border-pos-accent"
    >
      <Lock className="mx-auto mb-2 h-6 w-6 text-pos-muted" aria-hidden />
      <p className="font-semibold text-pos-ink">{FEATURE_LABELS[feature]}</p>
      <p className="mt-1 text-sm text-pos-muted">
        Tersedia mulai paket <PlanBadge plan={minPlanFor(feature)} />. Klik untuk melihat perbandingan paket.
      </p>
    </button>
  );
}

export function PlanProvider({ value, children }: { value: PlanCtx; children: ReactNode }) {
  return (
    <Ctx.Provider value={value}>
      {children}
      <UpgradeModal />
    </Ctx.Provider>
  );
}

type Detail = { feature?: Feature; requiredPlan?: Plan; message?: string; quota?: string };

function UpgradeModal() {
  const { plan, demo } = usePlan();
  const [detail, setDetail] = useState<Detail | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const on = (e: Event) => setDetail((e as CustomEvent<Detail>).detail);
    window.addEventListener(PLAN_EVENT, on);
    return () => window.removeEventListener(PLAN_EVENT, on);
  }, []);

  if (!detail) return null;
  const required = detail.requiredPlan ?? "growing";

  async function simulate(p: Plan) {
    setBusy(true);
    try {
      await api("/api/demo", { body: { plan: p } });
      window.location.reload();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="anim-fade no-print fixed inset-0 z-50 flex items-center justify-center bg-pos-ink/60 p-4" role="dialog" aria-modal="true" aria-labelledby="upgrade-title">
      <div className="anim-pop max-h-[90vh] w-full max-w-3xl overflow-auto rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="upgrade-title" className="text-lg font-bold text-pos-ink">
              {detail.feature ? `${FEATURE_LABELS[detail.feature]} tersedia di paket ${PLAN_CONFIG[required].label}` : `Upgrade ke paket ${PLAN_CONFIG[required].label}`}
            </h2>
            <p className="mt-1 text-sm text-pos-muted">{detail.message ?? `Paket Anda saat ini: ${PLAN_CONFIG[plan].label}.`}</p>
          </div>
          <button type="button" onClick={() => setDetail(null)} className="rounded-lg p-2 hover:bg-pos-bg" aria-label="Tutup">
            <X className="h-5 w-5" />
          </button>
        </div>
        <PlanTable highlight={required} current={plan} onPick={demo ? simulate : undefined} busy={busy} />
        {!demo && <p className="mt-4 text-sm text-pos-muted">Bayar lewat transfer bank atau QRIS. Paket aktif paling lambat 1×24 jam setelah pembayaran dikonfirmasi.</p>}
      </div>
    </div>
  );
}

export function PlanTable({ highlight, current, onPick, busy }: { highlight?: Plan; current: Plan; onPick?: (p: Plan) => void; busy?: boolean }) {
  const { businessName } = usePlan();
  return (
    <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {PLANS.map((p) => {
        const cfg = PLAN_CONFIG[p];
        const prev = PLANS[PLANS.indexOf(p) - 1];
        const added = cfg.features.filter((f) => !prev || !hasFeature(prev, f));
        return (
          <div key={p} className={`flex flex-col rounded-xl border p-4 ${p === highlight ? "border-pos-accent ring-2 ring-pos-accent/30" : "border-pos-line"}`}>
            <div className="flex items-center justify-between">
              <PlanBadge plan={p} />
              {p === current && <span className="text-xs font-medium text-pos-ok">Paket aktif</span>}
            </div>
            <p className="mt-2 text-xl font-bold tabular-nums text-pos-ink">{cfg.priceMonthly ? formatRupiah(cfg.priceMonthly) : "Gratis"}</p>
            <p className="text-xs text-pos-muted">{cfg.trialDays ? `${cfg.trialDays} hari` : "per bulan"}</p>
            <ul className="mt-3 space-y-1 text-xs text-pos-ink">
              {QUOTAS.map((q) => (
                <li key={q} className="tabular-nums">
                  {QUOTA_LABELS[q]}: <b>{cfg.limits[q] ?? "Unlimited"}</b>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs font-semibold text-pos-muted">{prev ? `Semua fitur ${PLAN_CONFIG[prev].label}, plus:` : "Fitur:"}</p>
            <ul className="mt-1 flex-1 list-disc space-y-0.5 pl-4 text-xs text-pos-ink">
              {added.map((f) => (
                <li key={f}>{FEATURE_LABELS[f]}</li>
              ))}
            </ul>
            {onPick && p !== current && (
              <button type="button" disabled={busy} onClick={() => onPick(p)} className="mt-4 min-h-11 rounded-lg bg-pos-accent px-3 text-sm font-semibold text-white hover:bg-pos-accent-hover disabled:opacity-50">
                Simulasikan {PLAN_CONFIG[p].label}
              </button>
            )}
            {!onPick && p !== current && p !== "trial" && (
              <a href={contactHref(`Halo TRACE, saya ingin upgrade bisnis "${businessName || "-"}" ke paket ${PLAN_CONFIG[p].label} (${formatRupiah(cfg.priceMonthly)}/bulan).`)} target="_blank" rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-11 items-center justify-center rounded-lg bg-pos-accent px-3 text-center text-sm font-semibold text-white hover:bg-pos-accent-hover">
                Pilih {PLAN_CONFIG[p].label} via {contactVia()}
              </a>
            )}
          </div>
        );
      })}
    </div>
  );
}
