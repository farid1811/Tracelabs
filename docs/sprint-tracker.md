# Sprint Tracker — TRACE Labs POS

Status: `[ ]` belum · `[x]` selesai (hanya setelah `typecheck && lint && test && build` hijau).
Ambil task teratas yang belum selesai pada fase aktif. Satu sesi = beberapa task kecil, satu commit per task.

**Fase aktif:** Selesai (Fase 1–7) — siap review PR

## Definition of Done (berlaku untuk setiap sprint/fase)
- `npm run typecheck && npm run lint && npm run test && npm run build` hijau.
- Logika uang (`src/lib/pos`), gating (`src/lib/entitlements`), dan sync (`src/lib/offline`) punya unit test.
- Input baru tervalidasi Zod; tabel baru punya `business_id` + RLS policy.
- Fitur berbayar dicek di server (403 `PLAN_UPGRADE_REQUIRED`) dan diberi badge di UI.
- UI Bahasa Indonesia; nominal `Rp 25.000` + `tabular-nums`.
- Acceptance Criteria fase di `docs/prd.md` §6 terpenuhi & semua item fase `[x]`.

---

## Langkah 0 — Pondasi dokumen
- [x] `CLAUDE.md`, `docs/prd.md`, `docs/design.md`, `docs/sprint-tracker.md`
- [x] Skill `pos-calculations`, `plan-gating`, `offline-sync`, `caveman`
- [x] `.claude/settings.json` (izin npm scripts)

## Fase 1 — Pondasi
- [x] Tambah script `typecheck` (`tsc --noEmit`) & `test` (`vitest run`), pasang Vitest; semua cek hijau
- [x] Website studio dipertahankan di route group `(site)` (URL tetap), POS di `/login` `/onboarding` `/pos` `/kds` `/dashboard`
- [x] Token warna Midnight-Blue di `@theme` + helper `formatRupiah` (+ test)
- [x] `src/lib/entitlements/plans.ts`: `PLAN_CONFIG`, `hasFeature`, `minPlanFor`, `withinQuota`, `isTrialExpired` (+ test 100%)
- [x] `src/lib/entitlements/server.ts`: `getEntitlement`, `assertFeature`, `assertQuota`, `PlanError` → 403 (+ test)
- [x] Pasang `@supabase/ssr` + `@supabase/supabase-js`; client browser/server; deteksi env kosong → mode lokal
- [x] Migrasi SQL: semua tabel PRD §5 (BIGINT uang, `business_id`, index, UNIQUE `client_tx_id`)
- [x] RLS policy semua tabel + helper `is_business_member(business_id)`; uji isolasi bisnis A vs B
- [x] `supabase/seed.sql`: 1 bisnis F&B (meja, modifier, resep) + 1 bisnis Retail (varian, grosir, barcode)
- [x] Data demo lokal (fallback tanpa Supabase) setara seed
- [x] Auth: login email owner, login kasir, layout `(auth)`; proteksi route backoffice
- [x] Onboarding: nama bisnis + pilih mode `fnb`/`retail` → buat bisnis, outlet, subscription `trial`
- [x] Switcher paket dev/demo + `usePlan`, `<PlanGate>`, `UpgradeModal`
- [x] API contoh ber-gate (mis. `POST /api/products` cek kuota) mengembalikan 403 sesuai kontrak (+ test)
- [x] Verifikasi AC Fase 1 (PRD §6) & update catatan

## Fase 2 — Backoffice Katalog & Outlet
- [x] Layout backoffice: sidebar navy, menu lengkap dengan badge paket
- [x] CRUD kategori
- [x] CRUD produk sederhana (harga, HPP, barcode, track stock) + kuota 50 produk trial
- [x] Varian SKU + harga grosir bertingkat (gate `retail_full`)
- [x] Modifier group & opsi (gate `fnb_full`)
- [x] Bahan baku + resep per produk/varian (gate `fnb_full`)
- [x] Manajemen outlet (pajak PB1/PPN, inklusif, service charge, pembulatan, lebar struk) + kuota outlet
- [x] Manajemen meja (F&B)
- [x] Halaman Paket Langganan: perbandingan, paket aktif, pemakaian kuota
- [x] Verifikasi AC Fase 2

## Fase 3 — Kasir POS Offline-First
- [x] `src/lib/pos`: keranjang, diskon, service, pajak, pembulatan, kembalian, split (+ test 100%)
- [x] Skema Dexie + sinkron katalog ke lokal
- [x] Layout `/pos` split 65/35 (tablet) & bar bawah (HP), indikator koneksi
- [x] Grid produk, kategori, pencarian, scan barcode USB & kamera
- [x] Keranjang + diskon item/nota + modifier sheet (F&B) + harga grosir (Retail)
- [x] Panel bayar: tunai/uang pas/kembalian, QRIS, kartu, e-wallet, transfer, split payment
- [x] Simpan order ke `pendingOrders` + `client_tx_id`; `POST /api/sync/orders` idempotent (+ test)
- [x] Auto-sync, backoff, tombol "Sinkronkan Sekarang", daftar gagal sinkron
- [x] F&B: tipe order, pilih meja, open bill, split bill
- [x] Shift: buka (modal awal), kas masuk/keluar, tutup + selisih (gate `shift`)
- [x] Struk 58mm/80mm (print CSS + ESC/POS Web Bluetooth), watermark trial, kirim WA
- [x] Manifest PWA + service worker app shell `/pos`
- [x] Kuota 150 transaksi/bulan trial ditegakkan server
- [x] Verifikasi AC Fase 3 (termasuk uji offline → online tanpa dobel)

## Fase 4 — Inventori Lanjutan & KDS
- [x] Kartu stok & `stock_movements` untuk setiap penjualan/penyesuaian
- [x] Potong bahan baku otomatis dari resep saat order lunas (+ test)
- [x] Peringatan stok menipis (produk & bahan)
- [x] Stock opname (hitung fisik → penyesuaian)
- [x] Retur barang retail (stok kembali + refund)
- [x] Gudang pusat + transfer stok antar outlet atomik (gate `warehouse`/`stock_transfer`)
- [x] Purchase Order supplier: draft → dikirim → diterima (tambah stok) (gate `purchase_order`)
- [x] `/kds` real-time (Supabase Realtime), status Mulai/Siap, warna waktu tunggu (gate `kds`)
- [x] Verifikasi AC Fase 4

## Fase 5 — CRM, Promo, Karyawan, Audit
- [x] Database pelanggan + riwayat belanja + pilih pelanggan di `/pos`
- [x] Poin loyalitas (aturan earn/redeem) (gate `crm`)
- [x] Engine promo: persen/nominal, voucher kode, bundling, happy hour (validasi server) (+ test)
- [x] Karyawan & role bawaan; PIN cepat ganti kasir (hash)
- [x] Absensi masuk/keluar (gate `attendance`)
- [x] Komisi karyawan (gate `commission`) (+ test)
- [x] Custom role & permission granular, ditegakkan server (gate `custom_role`)
- [x] Void/refund dengan alasan + audit log void/refund/ubah harga (gate `audit_log`)
- [x] Halaman API Key / Webhook (gate `api_webhook`)
- [x] Verifikasi AC Fase 5

## Fase 6 — Analitik & Polishing
- [x] Dashboard ringkasan (omzet, transaksi, rata-rata, terlaris) dengan Recharts
- [x] Laporan penjualan harian/bulanan & metode pembayaran
- [x] Laporan shift & selisih kas
- [x] Laba kotor vs laba bersih (HPP & beban operasional) (+ test agregasi)
- [x] Perbandingan multi-outlet & konsolidasi cabang (gate sesuai paket)
- [x] Export CSV (umkm) / Excel & PDF (growing)
- [x] Polishing PWA (installable, ikon, offline fallback) & aksesibilitas
- [x] E2E: skenario trial, umkm, growing, enterprise lulus
- [x] Verifikasi AC Fase 6 & rilis

---

## Fase 7 — Production Hardening
- [x] Simpan order atomik: RPC Postgres `apply_order` (orders, order_items, order_payments, potong stok/resep, poin member, kuota promo) + dedup `client_tx_id` (`for update` + `on conflict`)
- [x] API order (`/api/sync` → `applyOrder`) memakai `store.commitOrder`: Supabase → RPC, demo → MemoryStore dengan rollback (+ test atomik)
- [x] Uji SQL `supabase/tests/apply_order.sql` (dedup, gagal = nol perubahan, open bill → lunas, isolasi tenant) lulus di Postgres 16; uji negatif menangkap dedup rusak
- [x] Webhook `order.paid` ditandatangani HMAC-SHA256 (`X-TraceLabs-Signature: t=…,v1=…`) + retry backoff 0,5 s → 2 s (jaringan/429/5xx), dikirim via `after()` (+ test)
- [x] Signing secret per API key (`webhook_secret`, tampil sekali saat dibuat, tersembunyi dari API)
- [x] Tombol "Ganti bisnis" demo di menu samping mobile
- [x] Verifikasi: typecheck, lint, test, build + E2E (smoke, kasir, KDS, Sprint 5, 4 paket, mobile)

## Fase 8 — Go-Live: Auth Callback, Live E2E, UI Polish, Vercel
- [x] Route `/auth/callback` (tukar kode PKCE → sesi → `/onboarding` atau `/dashboard`); sign-up mengirim `emailRedirectTo` (+ test)
- [x] Fix: sign-up dengan konfirmasi email tidak lagi diarahkan ke `/onboarding` tanpa sesi (tampil "cek email"); login akun tanpa bisnis → `/onboarding` (sebelumnya mantul ke `/login`)
- [x] Live E2E di Supabase produksi (F&B + Retail): login → onboarding → produk → jual online + offline/sync → shift → stok → KDS/audit; gating Trial → UMKM → Growing → Enterprise; isolasi tenant; 0 error konsol/500/RLS; data uji dihapus
- [x] UI polish anti-slop: hover/press kartu produk, item keranjang masuk, modal/drawer/struk, status Online/Offline/Menyinkronkan (pulse hanya saat sync), sidebar active indicator, skeleton (tabel, laporan, KDS, `dashboard/loading.tsx`); hanya transform/opacity ≤ 180 ms, `prefers-reduced-motion` dihormati
- [x] Fix: overflow horizontal 375px di tabel backoffice (`sr-only` absolut lolos dari wrapper `overflow-x-auto` → wrapper `relative`)
- [x] Vercel: `regions: ["sin1"]` di `vercel.json`; Preview = mode demo (env Supabase hanya di Production)
- [x] Verifikasi: typecheck, lint, test, build + E2E demo (smoke, kasir, KDS, Sprint 5, 4 paket, mobile, overflow 19 halaman)

## Fase 9 — Pembayaran, Barcode, Dashboard, Super Admin, Landing
- [x] `/login` 2 tab (Masuk / Daftar Akun Baru: Nama Lengkap, Email, Kata Sandi + show/hide + hint 8 karakter, CTA "Buat Akun Gratis"); nama lengkap → `user_metadata.full_name` → nama owner saat onboarding
- [x] Guard `/onboarding` (mode Supabase): belum login → 307 ke `/login?tab=daftar` (proxy + cek ulang di halaman)
- [x] Barcode `/pos`: scanner USB/Bluetooth (keyboard wedge) tanpa fokus input + flash; modal "Scan Barcode" (BarcodeDetector, viewfinder, lanjut scan bila kode tak dikenal, fallback ketik manual, pesan izin/kamera berbahasa Indonesia); barcode demo EAN-13 valid
- [x] Pengaturan pembayaran `/dashboard/settings/payments`: metode aktif, rekening bank Indonesia, QRIS (upload/merchant); tabel `payment_settings`, `bank_accounts` (+ RLS)
- [x] Modal bayar: tunai (Uang Pas + pecahan, kembalian besar), QRIS, transfer (pilih rekening, salin, ref), e-wallet/EDC (penyedia + kode approval), split; `order_payments.provider/reference` tersimpan & tercetak di struk (+ test)
- [x] Dashboard: aksi cepat, checklist mulai cepat (auto-hilang), 4 KPI hari ini + tren vs kemarin + kartu stok menipis; sidebar dikelompokkan (+ test)
- [x] `/admin` super admin (env `SUPER_ADMIN_EMAILS` + tabel `platform_admins`, RPC SECURITY DEFINER): statistik, distribusi paket, ubah paket 1 klik, perpanjang masa aktif, isi/bersihkan data dummy (+ test SQL & unit)
- [x] Landing: `<Reveal>` (IntersectionObserver 0.12, sekali, 450 ms, 16px, stagger 60 ms) + navbar blur saat scroll; reduced-motion & tanpa-JS langsung tampil
- [x] Migrasi `sprint9_payments_admin` di produksi; data dummy F&B + Retail (14 hari) diisi via `/admin` — **jangan dihapus sampai user approve**
- [x] Verifikasi: typecheck, lint, test, build; E2E demo (Sprint 9 + regresi kasir/KDS/Sprint 5/4 paket) + overflow 375px 25 halaman; E2E login/admin/dummy terhadap Supabase produksi

## Fase 10 — Audit UX/USP: Kasir Cepat, Istilah Awam, Fitur Pembeda
- [x] Foto produk (kolom `products.image` data URL ≤ 60 KB + CHECK, dikecilkan di browser), tampil di kartu kasir
- [x] Onboarding: pilih contoh menu (Kedai Kopi, Warung Makan, Toko Kelontong, Fashion) atau mulai kosong (+ test)
- [x] Impor produk dari Excel/CSV (template, pratinjau, error per baris, lewati nama ganda, buat kategori, berhenti di kuota) (+ test)
- [x] Kasir mode cepat: Uang Pas = 1 tap lunas; struk tidak menghalangi (banner kembalian + tombol Struk); auto-print bila printer Bluetooth sudah tersambung; panel shift muncul saat kasir dibuka; hint F2 dihapus
- [x] Istilah awam (Untung kotor/bersih, Modal barang terjual, Hitung ulang stok, Pindah stok, Belum dibayar, Simpan Pesanan); grosir jadi baris form; nama paket Coba Gratis/UMKM/Berkembang/Bisnis Besar; menu Gudang/Riwayat Aktivitas/Integrasi disembunyikan bila paket tidak punya
- [x] Upgrade lewat WhatsApp (pesan terisi nama bisnis + paket; env `NEXT_PUBLIC_WA_NUMBER`, fallback email)
- [x] Penjaga Kasir (lonjakan batal/refund & diskon manual vs rata-rata 14 hari, selisih kas ≥ Rp 10.000), Restok Pintar (perkiraan habis + saran beli 14 hari + daftar belanja ke WA), Laporan hari ini ke WA (+ test)
- [x] Landing aplikasi kasir Bahasa Indonesia di `/` (masalah, manfaat, harga dari `PLAN_CONFIG`, FAQ, CTA daftar & WA); website studio pindah ke `/studio`
- [ ] Pendaftaran: SMTP bawaan Supabase dibatasi → matikan "Confirm email" atau pasang SMTP sendiri (dashboard Supabase, langkah di `.env.example`) — **butuh user**
- [x] Verifikasi: typecheck, lint, test, build; E2E demo (Sprint 10 + regresi kasir/KDS/Sprint 5/Sprint 9/4 paket) + overflow 375px 27 halaman; migrasi diuji di Postgres lokal

---

## Catatan & Pelajaran Sprint
<!-- Format: YYYY-MM-DD · Fase X · catatan singkat (bug, keputusan, alasan). Terbaru di atas. -->
- 2026-12-22 · Fase 9 · Super admin tanpa service-role key (tidak tersedia lewat konektor & berisiko bocor): RPC SECURITY DEFINER yang mengecek `platform_admins` sendiri + app mengecek `SUPER_ADMIN_EMAILS`. Dummy dibuat dari seed demo in-memory → `admin_import_dummy` (insert generik, tabel whitelist); bersihkan hanya `is_dummy` + akun `demo-%@tracelabs.test`.
- 2026-12-22 · Fase 9 · Pelajaran: `notFound()`/`redirect()` di halaman dinamis (Cache Components) terkirim setelah shell di-stream → status 200 + judul halaman bocor. Guard yang butuh status asli (404 `/admin`, 307 `/onboarding`) dipindah ke `src/proxy.ts`.
- 2026-12-22 · Fase 9 · Struk: tunai tercetak sebesar uang diterima (nominal + kembalian); no. referensi di baris sendiri agar tidak terpotong 32 kolom. Label pembayaran ASCII saja (printer thermal).
- 2026-12-21 · Fase 8 · SMTP bawaan Supabase hanya mengirim email ke anggota tim proyek dan menolak alamat lain ("Email address … is invalid") — pendaftaran pelanggan sungguhan butuh custom SMTP (mis. Resend) di Supabase Auth. Akun uji E2E dibuat langsung (terkonfirmasi) via SQL lalu dihapus.
- 2026-12-21 · Fase 8 · Pelajaran: elemen `sr-only` (position absolute) di dalam tabel ber-`overflow-x-auto` tanpa ancestor `relative` ikut memperlebar halaman → scroll horizontal di HP. Cek overflow wajib di 375px untuk semua halaman.
- 2026-12-21 · Fase 8 · Uji lokal ke Supabase dari container: fetch Node butuh `NODE_USE_ENV_PROXY=1` agar lewat proxy.
- 2026-12-21 · Go-live · Bug ditemukan saat persiapan produksi: onboarding Supabase selalu ditolak RLS. supabase-js `.insert().select()` = `INSERT ... RETURNING`, dan policy SELECT `users_roles` (`is_business_member`) belum melihat baris owner yang baru disisipkan; plus outlet disisipkan sebelum owner. Fix: migrasi `20261222000000_onboarding_rls_fix.sql` (user boleh membaca keanggotaannya sendiri) + owner disisipkan pertama. Uji `supabase/tests/onboarding.sql` (lulus; gagal tanpa fix). Pelajaran: uji RLS harus memakai pola `RETURNING` seperti klien.
- 2026-12-21 · Fase 7 · Risiko Fase 3 & 5 ditutup: penulisan order kini satu transaksi Postgres (`apply_order`, SECURITY INVOKER → RLS tetap berlaku). Perhitungan & validasi tetap di `applyOrder` (TS) agar mode demo dan Supabase memakai logika yang sama; RPC hanya menulis. Poin member kini dihitung di inti `applyOrder`, bukan hook; hook `afterPaid` tinggal untuk efek di luar DB (webhook).
- 2026-12-21 · Fase 7 · Open bill: `kitchen_status` & `created_at` dipertahankan saat bill dibayar; stok, poin, dan kuota promo hanya ditulis saat status `paid`. Dua perangkat membayar bill yang sama bersamaan → yang kedua `duplicate` (baris dikunci `for update`).
- 2026-12-21 · Fase 7 · Webhook: id delivery sama di setiap retry (penerima bisa dedup), redirect tidak diikuti, 4xx selain 429 tidak diulang. shortcut: retry hanya dalam satu `after()` (maks ~3 percobaan); upgrade ke antrean persisten bila butuh jaminan kirim berjam-jam.
- 2026-12-21 · Fase 7 · Pelajaran: test SQL tanpa kolom opsional memunculkan `not null` di RPC → RPC kini `coalesce` angka ke 0, tahan payload parsial.
- 2026-12-20 · Fase 6 · Agregasi laporan murni `src/lib/reports/aggregate.ts` (+ test): hanya order lunas, tanggal per WIB, penjualan bersih = total − pajak − pembulatan, laba kotor = bersih − HPP, laba bersih = laba kotor − kas keluar shift. Gating di server (`/api/reports`): Trial = 1 hari tanpa laba; UMKM + laba kotor & CSV; Growing + laba bersih, perbandingan outlet, Excel/PDF; Enterprise + konsolidasi semua outlet (tanpa konsolidasi ringkasan selalu per outlet). Angka terkunci tidak dikirim sama sekali.
- 2026-12-20 · Fase 6 · Excel = SpreadsheetML (.xls XML) tanpa dependency; CSV/Excel menetralkan sel formula (`=`, `+`, `@`). PDF = cetak browser area laporan. shortcut: tombol PDF hanya di-gate di UI (cetak terjadi di browser) — buat PDF server-side bila butuh arsip resmi.
- 2026-12-20 · Fase 6 · Demo: riwayat 30 hari dibuat sekali saat login demo (`seedDemoHistory`, PRNG deterministik, stok di-restok). Kuota transaksi dihitung sejak langganan dimulai; ganti ke Trial di demo = mulai trial baru.
- 2026-12-20 · Fase 6 · Bug ditemukan E2E: grid 2 kolom meluber di layar 375px (item grid `min-width:auto` + tabel). Fix `min-w-0`; switcher bisnis demo disembunyikan di mobile.
- 2026-12-20 · Fase 6 · E2E 4 paket lulus (status gating API + transaksi kasir + laporan + modal upgrade): trial/umkm/growing/enterprise. PWA: ikon 192/512/maskable + shortcut Kasir/Laporan.
- 2026-12-20 · Fase 5 · Engine promo `src/lib/pos/promo.ts` murni & dipakai kasir + server (`order-hooks`): satu promo terbaik per transaksi (tidak ditumpuk), lalu poin dari sisa tagihan. Jam/hari happy hour dihitung di WIB dari `created_at` order agar hasil offline = server. Voucher salah/poin lebih → `PROMO_INVALID`/`POINTS_INVALID`.
- 2026-12-20 · Fase 5 · Ganti kasir via PIN kini menyetel cookie operator yang ditandatangani HMAC dengan `pin_hash` (tak bisa dipalsukan, batal saat PIN diganti) → role/custom role berlaku di server, bukan cuma di UI. Manajer tidak bisa membuat/mengubah/menghapus akun pemilik. Izin custom role divalidasi enum.
- 2026-12-20 · Fase 5 · Bug ditemukan E2E: `onCreated?.(await api(...))` tidak menjalankan `api` bila callback kosong (optional call tidak mengevaluasi argumen) → form tambah tidak menyimpan. Dipisah jadi dua baris.
- 2026-12-20 · Fase 5 · Komisi = penjualan bersih (total − pajak − service − pembulatan) order lunas × tarif bps. Webhook `order.paid` hanya ke URL HTTPS. ~~webhook tanpa retry/HMAC~~ (selesai di Fase 7); endpoint publik `/api/v1` berbasis API key belum dibuat (butuh service-role di Supabase) — tambah saat ada integrasi nyata.
- 2026-12-20 · Fase 4 · KDS memakai polling 1,5 detik (E2E: order muncul di dapur ~1,3 detik). shortcut: ganti ke Supabase Realtime bila beban jadi masalah.
- 2026-12-20 · Fase 4 · Void/refund (termasuk retur retail) dikerjakan di Fase 4: stok/bahan dikembalikan (movement `return`), poin pelanggan dikoreksi, audit log `void`/`refund` selalu dicatat.
- 2026-12-20 · Fase 4 · Terima PO memperbarui HPP varian ke harga beli terakhir. Transfer stok menolak jika stok asal kurang (409 `INSUFFICIENT_STOCK`).
- 2026-12-20 · Fase 3 · Bug ditemukan E2E: katalog diminta dengan `outletId` milik bisnis sebelumnya → stok tampil 0. Server kini mengabaikan outlet yang bukan milik bisnis.
- 2026-12-20 · Fase 3 · `withSession` memanggil `connection()` di luar try agar sinyal prerender Next tidak tertangkap jadi 500 saat build.
- 2026-12-20 · Fase 3 · Sync: order/shift yang diubah saat sedang dikirim tidak ditandai synced (dibandingkan payload), langsung dikirim ulang di loop yang sama. Order ditolak server (validasi/total) masuk daftar "Gagal sinkron" dengan tombol kirim ulang — tidak pernah dihapus otomatis.
- 2026-12-20 · Fase 3 · Harga item di luar katalog saat ini (mis. katalog berubah saat offline) tetap diterima tapi dicatat `audit_logs.price_mismatch`. Total tetap dihitung ulang server; beda → `TOTAL_MISMATCH`.
- 2026-12-20 · Fase 3 · shortcut: ganti kasir via PIN butuh online (hash scrypt di server); open bill tersimpan per perangkat (tetap tersinkron ke server/KDS). ~~Langkah `applyOrder` belum satu transaksi DB~~ → selesai di Fase 7 (RPC `apply_order`).
- 2026-12-20 · Fase 3 · Service worker hanya didaftarkan di production build; fallback offline untuk navigasi `/pos` & `/kds`, API tidak pernah di-cache.
- 2026-12-20 · Fase 2 · `getSession()` memanggil `connection()`: tanpa itu `new Date()` di halaman sesi memicu error prerender Cache Components saat runtime (build tetap hijau!). Pelajaran: smoke test `next start` + Playwright wajib, build hijau saja tidak cukup.
- 2026-12-20 · Fase 2 · Backoffice CRUD memakai satu komponen `CrudPage` (config field) di atas API generik; field terkunci paket disembunyikan, tab/menu terkunci diberi badge paket.
- 2026-12-20 · Fase 2 · MemoryStore meniru `ON DELETE CASCADE` (produk → varian → resep) agar demo konsisten dengan SQL.
- 2026-12-20 · Fase 1 · Next 16 `cacheComponents` aktif: halaman berbasis sesi memakai `export const instant = false` (render per request). `redirect()` di layout dikirim sebagai redirect client (stream), bukan 307.
- 2026-12-20 · Fase 1 · Setiap produk punya ≥1 varian (produk sederhana = varian "Reguler"); harga/HPP/barcode/stok ada di varian. Stok = Σ `stock_movements` (view `stock_levels`), tidak ada kolom stok yang bisa melenceng.
- 2026-12-20 · Fase 1 · Semua tabel (termasuk `order_items`, `recipes`) punya `business_id` agar RLS cukup satu fungsi `is_business_member`. Uji RLS: `supabase/tests/rls_isolation.sql` lulus di Postgres 16 lokal (stub skema `auth`), uji negatif terbukti menangkap kebocoran.
- 2026-12-20 · Fase 1 · Data layer: interface `Store` (MemoryStore demo / SupabaseStore). API generik `/api/data/[table]` dengan konfigurasi `RESOURCES` (Zod + feature + quota + izin) — mutasi baru cukup menambah entri konfigurasi.
- 2026-12-20 · Fase 1 · Tambah tabel `cash_movements` (kas masuk/keluar shift → beban operasional) dan `api_keys` (Enterprise), di luar daftar PRD §5.
- 2026-12-20 · Langkah 0 · Repo ini berisi website studio TRACE Labs (Next.js 16.4, Tailwind v4, Zod 4). POS dibangun di repo yang sama; nasib halaman website diputuskan di task Fase 1.
- 2026-12-20 · Langkah 0 · `package.json` belum punya `typecheck` & `test`; ditambahkan di task pertama Fase 1.
- 2026-12-20 · Langkah 0 · Persen disimpan sebagai basis poin (1000 = 10%) agar semua hitungan tetap integer.
- 2026-12-20 · Fase 10 · Foto produk disimpan sebagai data URL kecil di kolom `products.image` (bukan Supabase Storage): ikut katalog offline Dexie tanpa request tambahan, dibatasi 60 KB oleh Zod + CHECK. Pindah ke Storage bila katalog > ~500 produk berfoto.
- 2026-12-20 · Fase 10 · Shift kasir tetap per perangkat (Dexie). Panel shift dibuka otomatis sekali saat kasir dimuat bila paket punya fitur shift dan perangkat belum membuka shift.
- 2026-12-20 · Fase 10 · Penjaga Kasir/Laporan hari ini memuat semua order & item lalu filter di memori (shortcut, sama seperti laporan); ganti ke query per tanggal bila data besar.
- 2026-12-20 · Pre-launch QA · Audit E2E di production (akun dummy Kopi Senja/Toko Maju Jaya + akun uji baru, dihapus setelah selesai). 10 bug/celah UX diperbaiki di PR #7: validasi API & error koneksi kini Bahasa Indonesia berlabel field, error auth Supabase dipetakan, import CSV menolak file kosong/tanpa kolom/Excel, daftar produk refresh setelah import, race polling KDS (`staleGuard`), label Penjaga Kasir untuk akun tanpa PIN, kartu dashboard trial (shift/stok/kuota).
- 2026-12-20 · Pre-launch QA · BLOCKER di luar kode: Supabase Auth memakai SMTP bawaan + "Confirm email" aktif → pendaftaran gagal `over_email_send_rate_limit` setelah beberapa email/jam. Matikan "Confirm email" atau pasang SMTP sendiri sebelum menerima pelanggan.
- 2026-12-20 · Pre-launch QA · Data stress-test dibersihkan: jumlah order/produk/shift dummy kembali ke baseline (221/7/28 & 137/6/15), stok = Σ movement, pelanggan/promo/langganan tidak berubah.
- 2026-12-20 · Pra-launch · Verifikasi pendaftaran & lupa kata sandi memakai kode OTP 6 digit (`verifyOtp` tipe `signup`/`recovery`) di halaman yang sama, bukan link: link sering terbuka di browser lain (PKCE gagal) atau "diklik" pemindai email. Template email Supabase wajib berisi `{{ .Token }}` → lihat `docs/email-templates.md`. Login dengan email belum terverifikasi langsung membuka langkah kode.
- 2026-12-21 · Studio · 6 halaman detail layanan di `/services/[slug]` (statis via `generateStaticParams`); konten di satu modul `src/lib/service-details.ts`, slug di `SERVICE_CATEGORIES`. Footer, Hero, kartu `/studio`, dan `/services` menautkan ke slug. Dengan Cache Components, `dynamicParams` tidak didukung: slug tak dikenal → `notFound()` (halaman 404 noindex, status 200 karena shell di-stream).
- 2026-12-21 · Studio · Beranda studio TRACE Labs kini di `/` (layanan 01–06 → `/services/[slug]`, blok TRACE POS, 4 tahap kerja); landing TRACE POS pindah ke `/kasir`; `/studio` redirect permanen (308) ke `/` lewat `next.config.ts`. Komponen beranda lama (Hero, ProblemSection, dll.) dihapus. Navbar/footer Bahasa Indonesia; `site-links.test.ts` menjaga semua link internal & sitemap tetap valid.
