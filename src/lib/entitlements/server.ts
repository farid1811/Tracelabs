import type { Session } from "@/lib/data/session";
import {
  PLAN_CONFIG,
  hasFeature,
  isTrialExpired,
  minPlanFor,
  minPlanForQuota,
  type Feature,
  type Plan,
  type Quota,
} from "./plans";

export type PlanErrorBody = {
  code: "PLAN_UPGRADE_REQUIRED";
  requiredPlan: Plan;
  message: string;
  feature?: Feature;
  quota?: Quota;
  limit?: number;
  reason?: "trial_expired";
};

export class PlanError extends Error {
  constructor(public body: PlanErrorBody) {
    super(body.message);
  }
}

type Ent = Pick<Session, "plan" | "subscription">;

export function assertFeature(ent: Ent, feature: Feature) {
  if (hasFeature(ent.plan, feature)) return;
  const requiredPlan = minPlanFor(feature);
  throw new PlanError({
    code: "PLAN_UPGRADE_REQUIRED",
    feature,
    requiredPlan,
    message: `Fitur ini tersedia mulai paket ${PLAN_CONFIG[requiredPlan].label}.`,
  });
}

/** `currentCount` dihitung di server dari DB, tidak pernah dari klien. */
export function assertQuota(ent: Ent, quota: Quota, currentCount: number) {
  const limit = PLAN_CONFIG[ent.plan].limits[quota];
  if (limit === null || currentCount < limit) return;
  const requiredPlan = minPlanForQuota(quota, currentCount + 1);
  throw new PlanError({
    code: "PLAN_UPGRADE_REQUIRED",
    quota,
    limit,
    requiredPlan,
    message: `Batas ${limit} pada paket ${PLAN_CONFIG[ent.plan].label} sudah tercapai. Upgrade ke ${PLAN_CONFIG[requiredPlan].label}.`,
  });
}

export function assertWritable(ent: Ent, now = new Date()) {
  if (!ent.subscription || !isTrialExpired(ent.subscription, now)) return;
  throw new PlanError({
    code: "PLAN_UPGRADE_REQUIRED",
    reason: "trial_expired",
    requiredPlan: "umkm",
    message: "Masa coba gratis sudah berakhir. Upgrade untuk melanjutkan.",
  });
}

const monthStart = (now: Date) => new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

/** Hitung pemakaian kuota saat ini dari store (server-side). */
export async function countQuota(s: Pick<Session, "store"> & { subscription?: { created_at: string } | null }, quota: Quota, now = new Date()): Promise<number> {
  switch (quota) {
    case "products":
      return (await s.store.list("products")).length;
    case "outlets":
      return (await s.store.list("outlets")).filter((o) => !o.is_warehouse).length;
    case "users":
      return (await s.store.list("users_roles")).length;
    case "transactionsPerMonth": {
      // transaksi sebelum langganan dimulai (mis. data impor/riwayat demo) tidak memakan kuota
      const start = s.subscription?.created_at ?? "";
      const from = monthStart(now) > start ? monthStart(now) : start;
      return (await s.store.list("orders")).filter((o) => o.created_at >= from && o.status !== "open").length;
    }
  }
}
