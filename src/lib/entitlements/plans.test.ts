import { describe, expect, it } from "vitest";
import {
  FEATURES,
  PLANS,
  PLAN_CONFIG,
  QUOTAS,
  hasFeature,
  isPlan,
  isTrialExpired,
  minPlanFor,
  minPlanForQuota,
  withinQuota,
} from "./plans";

describe("PLAN_CONFIG", () => {
  it("fitur kumulatif: aktif mulai minPlanFor ke atas, mati di bawahnya", () => {
    for (const f of FEATURES) {
      const min = PLANS.indexOf(minPlanFor(f));
      PLANS.forEach((p, i) => expect(hasFeature(p, f), `${f}@${p}`).toBe(i >= min));
    }
  });
  it("paket minimum sesuai PRD", () => {
    expect(minPlanFor("pos_basic")).toBe("trial");
    expect(minPlanFor("shift")).toBe("umkm");
    expect(minPlanFor("fnb_full")).toBe("growing");
    expect(minPlanFor("kds")).toBe("enterprise");
  });
  it("semua fitur terdaftar di enterprise", () => {
    expect(PLAN_CONFIG.enterprise.features.length).toBe(FEATURES.length);
  });
  it("limit kuota", () => {
    expect(PLAN_CONFIG.trial.limits).toEqual({ outlets: 1, users: 2, products: 50, transactionsPerMonth: 150 });
    expect(PLAN_CONFIG.umkm.limits.users).toBe(3);
    expect(PLAN_CONFIG.growing.limits.outlets).toBe(5);
    for (const q of QUOTAS) expect(PLAN_CONFIG.enterprise.limits[q]).toBeNull();
  });
});

describe("withinQuota", () => {
  it("di bawah limit diterima, tepat di limit ditolak", () => {
    expect(withinQuota("trial", "products", 49)).toBe(true);
    expect(withinQuota("trial", "products", 50)).toBe(false);
  });
  it("null = unlimited", () => {
    expect(withinQuota("umkm", "products", 1_000_000)).toBe(true);
  });
});

describe("minPlanForQuota", () => {
  it("paket termurah untuk jumlah yang dibutuhkan", () => {
    expect(minPlanForQuota("products", 51)).toBe("umkm");
    expect(minPlanForQuota("outlets", 2)).toBe("growing");
    expect(minPlanForQuota("outlets", 6)).toBe("enterprise");
    expect(minPlanForQuota("users", 2)).toBe("trial");
    expect(minPlanForQuota("users", 4)).toBe("growing");
  });
});

describe("isTrialExpired & isPlan", () => {
  const now = new Date("2026-12-20T00:00:00Z");
  it("trial lewat tanggal = expired", () => {
    expect(isTrialExpired({ plan: "trial", trial_ends_at: "2026-12-19T00:00:00Z" }, now)).toBe(true);
    expect(isTrialExpired({ plan: "trial", trial_ends_at: "2026-12-21T00:00:00Z" }, now)).toBe(false);
  });
  it("paket berbayar tidak pernah expired trial", () => {
    expect(isTrialExpired({ plan: "umkm", trial_ends_at: "2020-01-01T00:00:00Z" }, now)).toBe(false);
  });
  it("isPlan", () => {
    expect(isPlan("growing")).toBe(true);
    expect(isPlan("gold")).toBe(false);
  });
});
