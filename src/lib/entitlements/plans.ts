export const PLANS = ["trial", "umkm", "growing", "enterprise"] as const;
export type Plan = (typeof PLANS)[number];

const TRIAL = ["pos_basic", "receipt_basic", "report_daily"] as const;
const UMKM = [
  "shift",
  "stock_basic",
  "receipt_no_watermark",
  "receipt_whatsapp",
  "report_gross_profit",
  "export_csv",
] as const;
const GROWING = [
  "fnb_full",
  "retail_full",
  "promo",
  "crm",
  "report_pnl",
  "report_multi_outlet",
  "attendance",
  "commission",
  "export_excel_pdf",
] as const;
const ENTERPRISE = [
  "kds",
  "warehouse",
  "stock_transfer",
  "purchase_order",
  "custom_role",
  "audit_log",
  "api_webhook",
  "report_consolidated",
] as const;

export const FEATURES = [...TRIAL, ...UMKM, ...GROWING, ...ENTERPRISE] as const;
export type Feature = (typeof FEATURES)[number];

export const QUOTAS = ["outlets", "users", "products", "transactionsPerMonth"] as const;
export type Quota = (typeof QUOTAS)[number];

type PlanDef = {
  label: string;
  priceMonthly: number;
  trialDays?: number;
  /** null = unlimited */
  limits: Record<Quota, number | null>;
  /** kumulatif: termasuk fitur paket di bawahnya */
  features: readonly Feature[];
};

export const PLAN_CONFIG: Record<Plan, PlanDef> = {
  trial: {
    label: "Coba Gratis",
    priceMonthly: 0,
    trialDays: 14,
    limits: { outlets: 1, users: 2, products: 50, transactionsPerMonth: 150 },
    features: [...TRIAL],
  },
  umkm: {
    label: "UMKM",
    priceMonthly: 99000,
    limits: { outlets: 1, users: 3, products: null, transactionsPerMonth: null },
    features: [...TRIAL, ...UMKM],
  },
  growing: {
    label: "Berkembang",
    priceMonthly: 249000,
    limits: { outlets: 5, users: null, products: null, transactionsPerMonth: null },
    features: [...TRIAL, ...UMKM, ...GROWING],
  },
  enterprise: {
    label: "Bisnis Besar",
    priceMonthly: 599000,
    limits: { outlets: null, users: null, products: null, transactionsPerMonth: null },
    features: [...TRIAL, ...UMKM, ...GROWING, ...ENTERPRISE],
  },
};

export const FEATURE_LABELS: Record<Feature, string> = {
  pos_basic: "Kasir dasar (online/offline)",
  receipt_basic: "Struk standar",
  report_daily: "Laporan penjualan harian",
  shift: "Shift kasir (buka/tutup kas)",
  stock_basic: "Manajemen stok & stok menipis",
  receipt_no_watermark: "Struk tanpa watermark",
  receipt_whatsapp: "Kirim struk via WhatsApp",
  report_gross_profit: "Laporan omzet & laba kotor",
  export_csv: "Export CSV",
  fnb_full: "F&B lengkap (meja, open bill, modifier, resep)",
  retail_full: "Retail lengkap (multi-varian, harga grosir)",
  promo: "Promo & voucher",
  crm: "CRM member & poin",
  report_pnl: "Laporan laba rugi lengkap",
  report_multi_outlet: "Perbandingan multi-outlet",
  attendance: "Absensi karyawan",
  commission: "Komisi karyawan",
  export_excel_pdf: "Export Excel & PDF",
  kds: "Kitchen Display System",
  warehouse: "Gudang pusat",
  stock_transfer: "Pindah stok antar outlet",
  purchase_order: "Purchase Order supplier",
  custom_role: "Custom role & permission",
  audit_log: "Audit log aktivitas sensitif",
  api_webhook: "API Key & Webhook",
  report_consolidated: "Konsolidasi laporan multi-cabang",
};

export const QUOTA_LABELS: Record<Quota, string> = {
  outlets: "Outlet",
  users: "Pengguna",
  products: "Produk",
  transactionsPerMonth: "Transaksi/bulan",
};

export function isPlan(v: unknown): v is Plan {
  return typeof v === "string" && (PLANS as readonly string[]).includes(v);
}

export function hasFeature(plan: Plan, feature: Feature): boolean {
  return PLAN_CONFIG[plan].features.includes(feature);
}

export function minPlanFor(feature: Feature): Plan {
  return PLANS.find((p) => hasFeature(p, feature)) ?? "enterprise";
}

export function withinQuota(plan: Plan, quota: Quota, currentCount: number): boolean {
  const limit = PLAN_CONFIG[plan].limits[quota];
  return limit === null || currentCount < limit;
}

/** Paket termurah yang mengizinkan memiliki `neededCount` entitas. */
export function minPlanForQuota(quota: Quota, neededCount: number): Plan {
  return (
    PLANS.find((p) => {
      const limit = PLAN_CONFIG[p].limits[quota];
      return limit === null || neededCount <= limit;
    }) ?? "enterprise"
  );
}

export type SubscriptionLike = { plan: Plan; trial_ends_at: string | null };

export function isTrialExpired(sub: SubscriptionLike, now: Date): boolean {
  return sub.plan === "trial" && !!sub.trial_ends_at && now >= new Date(sub.trial_ends_at);
}
