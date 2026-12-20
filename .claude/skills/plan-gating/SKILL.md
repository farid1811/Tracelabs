---
name: plan-gating
description: Feature gating 4 paket langganan TRACE Labs (trial, umkm, growing, enterprise) — PLAN_CONFIG terpusat, guard server yang mengembalikan HTTP 403 PLAN_UPGRADE_REQUIRED, dan pola UI badge/modal upgrade. Pakai setiap kali menambah fitur berbayar, API Route mutasi, kuota, atau menu backoffice.
---

# Plan Gating

## Sumber kebenaran tunggal
`src/lib/entitlements/plans.ts` mengekspor `PLAN_CONFIG` — **satu-satunya** tempat limit &
flag didefinisikan. Komponen/API tidak boleh menulis `if (plan === 'growing')`; selalu lewat helper.

```ts
export const PLANS = ['trial', 'umkm', 'growing', 'enterprise'] as const;
export type Plan = (typeof PLANS)[number];

export const FEATURES = [
  'pos_basic', 'receipt_basic', 'report_daily',                       // trial
  'shift', 'stock_basic', 'receipt_no_watermark', 'receipt_whatsapp',
  'report_gross_profit', 'export_csv',                               // umkm
  'fnb_full', 'retail_full', 'promo', 'crm', 'report_pnl',
  'report_multi_outlet', 'attendance', 'commission', 'export_excel_pdf', // growing
  'kds', 'warehouse', 'stock_transfer', 'purchase_order', 'custom_role',
  'audit_log', 'api_webhook', 'report_consolidated',                 // enterprise
] as const;
export type Feature = (typeof FEATURES)[number];

type Quota = 'outlets' | 'users' | 'products' | 'transactionsPerMonth';

export const PLAN_CONFIG: Record<Plan, {
  label: string;
  trialDays?: number;
  limits: Record<Quota, number | null>; // null = unlimited
  features: readonly Feature[];          // kumulatif, sudah termasuk paket di bawahnya
}> = { /* isi sesuai tabel di bawah */ };
```

| Paket | outlets | users | products | trx/bulan | fitur baru |
|---|---|---|---|---|---|
| `trial` (14 hari) | 1 | 2 | 50 | 150 | pos_basic, receipt_basic, report_daily |
| `umkm` | 1 | 3 (kasir) | null | null | shift, stock_basic, receipt_no_watermark, receipt_whatsapp, report_gross_profit, export_csv |
| `growing` | 5 | null | null | null | fnb_full, retail_full, promo, crm, report_pnl, report_multi_outlet, attendance, commission, export_excel_pdf |
| `enterprise` | null | null | null | null | kds, warehouse, stock_transfer, purchase_order, custom_role, audit_log, api_webhook, report_consolidated |

Fitur dibangun kumulatif: `features` paket N = fitur paket N-1 + fitur barunya (bangun dengan spread,
jangan salin manual).

## Helper (pure, 100% unit test)
- `hasFeature(plan, feature): boolean`
- `minPlanFor(feature): Plan` — paket termurah yang punya fitur itu (untuk badge & payload 403).
- `withinQuota(plan, quota, currentCount): boolean` — `null` = selalu true; cek `current < limit`
  sebelum membuat entitas baru.
- `minPlanForQuota(quota, neededCount): Plan`
- `isTrialExpired(sub, now): boolean` — `now` di-inject (tanpa `Date.now()` di dalam).

## Guard server (wajib sebelum mutasi DB)
`src/lib/entitlements/server.ts`:
- `getEntitlement(businessId)` → baca `subscriptions` (plan, status, trial_ends_at) via Supabase
  server client; fallback mode lokal = plan dari switcher demo.
- `assertFeature(ent, feature)` & `assertQuota(ent, quota, count)` melempar `PlanError`.
- API Route/Server Action menangkap `PlanError` → respons:

```http
HTTP/1.1 403 Forbidden
{ "code": "PLAN_UPGRADE_REQUIRED", "feature": "kds", "requiredPlan": "enterprise",
  "message": "Fitur ini tersedia mulai paket Enterprise." }
```
(untuk kuota: `"quota": "products", "limit": 50` menggantikan `feature`.)

Urutan di handler: auth → Zod parse → `getEntitlement` → `assertFeature`/`assertQuota` → mutasi.
Hitung kuota di server (`count` dari DB), jangan percaya angka dari klien.
Trial kedaluwarsa: semua mutasi ditolak kecuali sync order offline yang `created_at` klien-nya
sebelum `trial_ends_at` dan upgrade paket.

Lapisan kedua (disarankan untuk kuota kritis): trigger/RPC Postgres yang menolak insert
melewati limit, agar klien yang memanggil Supabase langsung juga terhalang.

## UI
- `usePlan()` (client) membaca entitlement yang dikirim dari server layout; `<PlanGate feature>`
  merender children atau versi terkunci (badge `minPlanFor(feature)` + gembok).
- Item terkunci tetap tampil; klik → `UpgradeModal` (lihat `docs/design.md` §6).
- Fetch wrapper memetakan 403 `PLAN_UPGRADE_REQUIRED` → buka `UpgradeModal`.
- Mode dev/demo: switcher paket di header backoffice ("Simulasikan Upgrade"), disembunyikan di production.

## Test wajib
- Setiap fitur hanya `true` mulai `minPlanFor` ke atas (iterasi `FEATURES × PLANS`).
- Batas kuota: tepat di limit ditolak, satu di bawah diterima, `null` selalu diterima.
- Trial expired vs belum (inject `now`).
- Satu test API Route: paket kurang → 403 dengan body sesuai kontrak.
