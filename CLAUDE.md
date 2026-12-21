# CLAUDE.md — TRACE Labs POS

Sistem POS & Manajemen Bisnis all-in-one untuk UMKM (F&B dan Retail), offline-first PWA,
dengan 4 paket langganan yang di-gate nyata di server dan UI. Pesaing: Moka, Majoo, Qasir.

## Wajib dibaca sebelum coding
1. `docs/sprint-tracker.md` — backlog, status task, catatan antar sesi (SELALU pertama).
2. `docs/prd.md` — fitur, paket, skema DB, roadmap 6 fase + acceptance criteria.
3. `docs/design.md` — warna, layout `/pos`, pola UI feature gating, format Rupiah.
4. Semua skill di `.claude/skills/`:
   - `pos-calculations` — aturan hitung keranjang/pajak/kembalian/HPP/selisih shift.
   - `plan-gating` — `PLAN_CONFIG` & guard 403 `PLAN_UPGRADE_REQUIRED`.
   - `offline-sync` — Dexie, antrean offline, `client_tx_id` idempotent.
   - `caveman` — format balasan chat ultra-ringkas.
5. `AGENTS.md` — versi Next.js di repo ini punya breaking changes; cek
   `node_modules/next/dist/docs/` sebelum memakai API Next yang tidak yakin.

## Tech stack
- Next.js 15+ (repo saat ini 16.x) App Router, TypeScript `strict`, React 19.
- Tailwind CSS v4, Lucide Icons (`lucide-react`), Recharts (grafik laporan).
- Supabase: PostgreSQL + Auth + RLS + Storage + Realtime (`@supabase/ssr`, `@supabase/supabase-js`).
- Dexie.js (IndexedDB) untuk katalog lokal & antrean transaksi offline.
- PWA: `app/manifest.ts` + service worker (`public/sw.js`), tanpa library PWA tambahan kecuali terbukti perlu.
- Zod untuk validasi semua input (form, API Route, Server Action, payload sync).
- Vitest untuk unit test.

## Struktur folder
```
src/app/(auth)/          login owner/kasir, PIN cepat ganti kasir, onboarding pilih mode fnb|retail
src/app/pos/             layar kasir full-screen offline-first (adaptif F&B & Retail)
src/app/kds/             Kitchen Display System real-time (F&B, paket enterprise)
src/app/(backoffice)/    dashboard, produk & stok, transaksi & shift, pelanggan & promo,
                         laporan keuangan, karyawan, gudang & PO, pengaturan outlet & paket
src/app/api/             API Route (semua mutasi lewat guard entitlement + Zod)
src/lib/pos/             pure functions: keranjang, diskon, PB1/PPN, service charge,
                         kembalian, HPP, selisih shift (+ *.test.ts di sebelahnya)
src/lib/entitlements/    PLAN_CONFIG 4 paket + guard server (assertFeature/assertQuota) & hook UI
src/lib/offline/         skema Dexie, sync queue, dedup client_tx_id (UUID v4)
src/lib/supabase/        client browser/server, tipe DB hasil generate
supabase/migrations/     SQL skema + RLS (urut timestamp)
supabase/seed.sql        data demo: 1 bisnis F&B + 1 bisnis Retail
```
`/` = beranda studio TRACE Labs (`src/app/(site)/page.tsx`); landing TRACE POS di `/kasir`; `/studio` redirect ke `/`. Halaman lain:
`about`, `services`, `solutions`, `contact`; jangan dihapus tanpa task eksplisit.

## Aturan ketat (tidak boleh dilanggar)
- **Uang = integer Rupiah.** Kolom `BIGINT`, tipe TS `number` bulat. Tidak ada float untuk nominal;
  setiap pembagian/persen langsung `Math.round`. Persen disimpan sebagai basis poin (`1000` = 10%).
- **Isolasi tenant.** Setiap tabel bisnis punya `business_id` NOT NULL + RLS aktif
  (`business_id` harus milik user via `users_roles`). Tidak ada tabel tanpa policy.
- **Feature gating di server.** Setiap mutasi cek paket via `src/lib/entitlements` sebelum
  menyentuh DB → gagal = HTTP 403 `{ code: "PLAN_UPGRADE_REQUIRED", requiredPlan }`.
  Menyembunyikan di UI saja = bug.
- **Validasi Zod** di setiap batas kepercayaan (API Route, Server Action, payload sync offline).
- **Idempotensi.** Order dari kasir membawa `client_tx_id` UUID v4; kolom UNIQUE per bisnis.
- **UI 100% Bahasa Indonesia**, ramah kasir & owner UMKM (istilah: "Bayar", "Kembalian",
  "Tutup Shift", "Stok Menipis"). Format uang `Rp 25.000` + `tabular-nums`.
- **Fallback lokal.** App harus bisa jalan (mode demo) walau env Supabase kosong.
- YAGNI: pakai API bawaan/library terpasang dulu; jangan tambah dependency untuk beberapa baris.
- Jangan commit `.env*` (kecuali `.env.example`) atau service-role key.

## Perintah wajib
```
npm run dev         # server dev
npm run typecheck   # tsc --noEmit
npm run lint        # eslint
npm run test        # vitest run
npm run build       # next build
```
Catatan: `typecheck` & `test` (Vitest) belum ada di `package.json` — ditambahkan di task
pertama Fase 1.

## Siklus Agile & Loop Engineering (setiap sesi sprint)
1. Baca `docs/sprint-tracker.md` → pilih **1 task kecil** teratas yang belum `[x]`.
2. Rencanakan singkat (file yang disentuh, test yang dibutuhkan).
3. Tulis kode + unit test (logika uang, gating, sync = wajib test).
4. Jalankan: `npm run typecheck && npm run lint && npm run test && npm run build`.
5. Gagal? **Self-healing loop**: analisa error → perbaiki akar masalah → jalankan ulang
   SELURUH verifikasi. Maks 5 putaran; jika masih merah, catat di "Catatan & Pelajaran
   Sprint" dan laporkan ke user, jangan klaim selesai.
6. Hijau → centang `[x]` task di `docs/sprint-tracker.md`, catat keputusan penting, commit.
7. **Dilarang** menyatakan sprint/fase selesai sebelum semua cek hijau DAN semua item fase
   itu sudah `[x]` di `docs/sprint-tracker.md`.

## Commit
- Satu task = satu commit, pesan format `feat(pos): ...`, `fix(sync): ...`, `docs: ...`.
- Kerja di branch fitur, bukan langsung di `master`/`main`.

## Gaya balasan chat
Ikuti skill `caveman`: daftar file berubah, status `typecheck/lint/test/build`, 1 baris
langkah berikutnya. Jangan salin isi kode ke chat.
