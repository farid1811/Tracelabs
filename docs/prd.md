# PRD — TRACE Labs POS

## 1. Ringkasan
POS & manajemen bisnis all-in-one untuk UMKM Indonesia. Ringan, cepat dipakai kasir,
fleksibel untuk **F&B** maupun **Retail**, **offline-first PWA**, dan memiliki **4 paket
langganan** yang dibatasi nyata di backend dan frontend.

Pengguna: Owner, Manager Outlet, Kasir, Staff Gudang/Dapur.
Perangkat utama: tablet 1024px landscape, HP 375px, PC kasir + USB barcode scanner + printer thermal.

## 2. Mode Usaha Fleksibel
Dipilih saat onboarding bisnis; dapat di-override per outlet (`outlets.mode`: `fnb` | `retail`).

### 2.1 Mode F&B
- Tipe order: Dine-in, Takeaway, Delivery.
- Manajemen meja (status kosong/terisi, pindah/gabung meja).
- Modifier/topping (grup wajib/opsional, min/maks pilihan, harga tambahan) & catatan dapur per item.
- Open bill (simpan pesanan, bayar nanti) & split bill (per item / per nominal).
- Tiket dapur (cetak) & Kitchen Display System (`/kds`) real-time.
- Bahan baku & resep: stok bahan otomatis terpotong saat item terjual.

### 2.2 Mode Retail
- Scan barcode: kamera HP/tablet (`BarcodeDetector` API, fallback input manual) & USB
  scanner (keyboard listener: input cepat diakhiri Enter).
- Varian SKU (ukuran/warna), masing-masing punya SKU, barcode, harga, stok sendiri.
- Harga grosir bertingkat (min qty → harga satuan) vs harga eceran.
- Stok per SKU + peringatan stok menipis (`min_stock`).
- Retur barang (menambah stok kembali + refund tercatat).

## 3. Modul Inti
1. **Kasir POS Cepat (offline-first PWA)** — cari/scan produk, keranjang, diskon item & nota
   (persen/nominal), pajak PB1/PPN & service charge opsional, multi-metode bayar (Tunai dengan
   tombol uang pas + kembalian, QRIS, Debit/Kredit, E-Wallet, Transfer, Split Payment), cetak
   struk thermal 58mm/80mm (`window.print` + ESC/POS via Web Bluetooth), kirim struk via
   WhatsApp (`wa.me` link berisi ringkasan + tautan struk).
2. **Shift Kasir** — buka shift (modal awal), kas masuk/keluar operasional, tutup shift
   (input uang fisik → sistem hitung uang seharusnya → tampilkan selisih).
3. **Katalog & Inventori** — kategori, produk, varian/modifier, kartu stok (masuk/keluar/
   penyesuaian), stock opname, bahan baku & resep (F&B), gudang pusat & transfer antar outlet,
   Purchase Order ke supplier.
4. **CRM & Promo** — database pelanggan, riwayat belanja, poin loyalitas, kode voucher, promo
   otomatis (diskon, bundling, happy hour berdasarkan jam/hari).
5. **Karyawan & Hak Akses** — role bawaan (Owner, Manager Outlet, Kasir, Staff Gudang/Dapur),
   PIN login cepat kasir, absensi masuk/keluar, komisi karyawan.
6. **Laporan & Analitik** — penjualan harian/bulanan, metode pembayaran, produk terlaris,
   laporan shift & selisih kas, kartu stok, Laba Kotor vs Laba Bersih (setelah HPP & beban
   operasional), perbandingan antar outlet, ekspor CSV/Excel & PDF.

## 4. Paket Langganan (Feature Gating)
Sumber kebenaran: `PLAN_CONFIG` di `src/lib/entitlements/` (lihat skill `plan-gating`).
Dicek di server (API Route/Server Action/RLS-friendly RPC) **dan** di UI.

| | Free Trial `trial` | UMKM `umkm` | Growing `growing` | Enterprise `enterprise` |
|---|---|---|---|---|
| Masa | 14 hari | bulanan | bulanan | bulanan |
| Outlet | 1 | 1 | 5 | unlimited |
| User/Kasir | 2 user | 3 kasir | unlimited | unlimited |
| Produk | 50 | unlimited | unlimited | unlimited |
| Transaksi/bulan | 150 | unlimited | unlimited | unlimited |

Fitur kumulatif (paket di atas mewarisi semua fitur paket di bawahnya):
- **Trial**: kasir dasar (online/offline), struk standar (dengan watermark), laporan penjualan harian.
- **UMKM**: + shift kasir (buka/tutup kas), manajemen stok dasar & stok menipis, struk tanpa
  watermark + kirim WA, laporan omzet & laba kotor, export CSV.
- **Growing**: + F&B lengkap (meja, open bill, modifier, resep & potong bahan otomatis) / Retail
  lengkap (multi-varian, harga grosir), promo & voucher, CRM member & poin, laporan laba rugi
  lengkap & perbandingan multi-outlet, absensi & komisi, export Excel & PDF.
- **Enterprise / UMB**: + KDS real-time, gudang pusat & transfer stok antar outlet, Purchase
  Order supplier, custom role & permission granular, audit log (void, refund, ubah harga),
  halaman API Key / Webhook, konsolidasi laporan multi-cabang.

Perilaku saat batas tercapai: server menolak dengan HTTP 403 `PLAN_UPGRADE_REQUIRED`
(`requiredPlan`, `feature` atau `quota`). Trial kedaluwarsa → mode baca-saja + ajakan upgrade;
transaksi offline yang sudah tercatat sebelum kedaluwarsa tetap diterima saat sync.

## 5. Skema Database Inti (Supabase PostgreSQL)
Semua nominal `BIGINT` Rupiah. Semua tabel bisnis: `id uuid pk`, `business_id uuid not null`,
`created_at timestamptz`, RLS aktif.

| Tabel | Kolom kunci |
|---|---|
| `businesses` | name, mode (`fnb`/`retail`), owner_id, tax_settings jsonb |
| `subscriptions` | business_id, plan (`trial`/`umkm`/`growing`/`enterprise`), status, trial_ends_at, current_period_end |
| `outlets` | business_id, name, mode, address, tax_pb1_bps, tax_ppn_bps, tax_inclusive, service_charge_bps, receipt_width (58/80) |
| `users_roles` | business_id, user_id, outlet_id null, role, permissions jsonb, pin_hash |
| `categories` | business_id, name, sort_order |
| `products` | business_id, category_id, name, type (`simple`/`variant`), price, cost, track_stock, barcode, is_active |
| `product_variants` | product_id, sku, barcode, name, price, cost, stock, min_stock, wholesale_tiers jsonb `[{min_qty, price}]` |
| `modifiers` | business_id, group_name, name, price, is_required, min_select, max_select |
| `ingredients` | business_id, outlet_id, name, unit, stock, min_stock, cost_per_unit |
| `recipes` | product_id/variant_id, ingredient_id, qty |
| `tables` | outlet_id, name, capacity, status |
| `shifts` | outlet_id, cashier_id, opened_at, closed_at, opening_cash, cash_in, cash_out, expected_cash, actual_cash, difference |
| `orders` | outlet_id, shift_id, client_tx_id UNIQUE(business_id, client_tx_id), order_type, table_id, customer_id, status (`open`/`paid`/`void`/`refunded`), subtotal, discount_total, service_charge, tax_total, rounding, total, kitchen_status |
| `order_items` | order_id, product_id, variant_id, qty, unit_price, modifiers jsonb, discount, line_total, note |
| `order_payments` | order_id, method (`cash`/`qris`/`card`/`ewallet`/`transfer`), amount, tendered, change |
| `stock_movements` | outlet_id, variant_id/ingredient_id, type (`sale`/`purchase`/`adjust`/`transfer_in`/`transfer_out`/`opname`/`return`), qty, ref_id |
| `purchase_orders` | outlet_id, supplier_name, status, items jsonb, total |
| `customers` | business_id, name, phone, points, total_spent |
| `promos` | business_id, type (`percent`/`nominal`/`bundle`/`happy_hour`), code, rules jsonb, starts_at, ends_at |
| `attendance_logs` | business_id, user_id, outlet_id, clock_in, clock_out |
| `audit_logs` | business_id, actor_id, action (`void`/`refund`/`price_change`/...), entity, before jsonb, after jsonb |

## 6. Roadmap 6 Fase
Detail task & status ada di `docs/sprint-tracker.md`.

### Fase 1 — Pondasi
Next.js + Tailwind + Vitest, skema SQL Supabase & RLS, Auth, engine 4 paket
(`src/lib/entitlements/`), onboarding pilih mode, seed demo (1 bisnis F&B + 1 Retail),
switcher paket (dev/demo), fallback mode lokal tanpa env Supabase.
**AC:**
- `npm run typecheck && lint && test && build` hijau.
- Migrasi SQL membuat semua tabel §5 dengan RLS aktif; user bisnis A tidak bisa membaca data bisnis B (diuji via SQL/test).
- `PLAN_CONFIG` + `assertFeature`/`assertQuota` 100% unit-tested; API contoh mengembalikan 403 `PLAN_UPGRADE_REQUIRED`.
- Onboarding menyimpan mode `fnb`/`retail`; tanpa env Supabase app berjalan dengan data demo lokal.
- Switcher paket mengubah perilaku gating secara langsung.

### Fase 2 — Backoffice Katalog & Outlet
Katalog, produk, varian/modifier, bahan baku/resep, manajemen outlet, halaman paket langganan.
**AC:** CRUD tervalidasi Zod; limit 50 produk trial & limit outlet ditolak server; varian/
modifier/resep terkunci di bawah Growing dengan badge + modal upgrade; halaman paket
menampilkan perbandingan & paket aktif.

### Fase 3 — Kasir POS Offline-First
`/pos` dengan Dexie, sync queue, mode F&B & Retail, multi-payment, shift, struk 58/80mm + WA.
**AC:** transaksi bisa dibuat saat offline dan tersinkron otomatis tanpa dobel (`client_tx_id`);
indikator "Offline — X transaksi menunggu sinkron"; split payment & kembalian benar (unit test);
tutup shift menampilkan selisih; struk tercetak rapi di 58mm & 80mm; scan barcode USB menambah
item; limit 150 transaksi/bulan trial ditegakkan server.

### Fase 4 — Inventori Lanjutan & KDS
Stock opname, resep potong otomatis, gudang pusat, transfer stok, PO supplier, `/kds`.
**AC:** penjualan item F&B memotong bahan sesuai resep (tercatat di `stock_movements`); opname
membuat penyesuaian; transfer mengurangi outlet asal & menambah tujuan atomik; PO diterima
menambah stok; KDS menerima order baru real-time < 2 detik dan dapat ubah status; fitur
enterprise ditolak di paket lain.

### Fase 5 — CRM, Promo, Karyawan, Audit
Member & poin, engine promo/voucher, PIN kasir, absensi, komisi, custom role, audit log.
**AC:** poin bertambah sesuai aturan saat order lunas; voucher tervalidasi (periode, kuota,
min belanja) di server; happy hour aktif sesuai jam; ganti kasir via PIN < 3 detik; void/refund/
ubah harga tercatat di `audit_logs` (enterprise); custom role membatasi aksi di server.

### Fase 6 — Analitik & Polishing
Dashboard, laba rugi, multi-outlet, export Excel/PDF, polishing PWA, verifikasi E2E 4 paket.
**AC:** angka laporan cocok dengan data transaksi (test agregasi); laba bersih = laba kotor −
beban operasional; export CSV/Excel/PDF sesuai paket; PWA installable & lolos audit dasar;
skenario E2E tiap paket (trial/umkm/growing/enterprise) lulus dan tercatat.
