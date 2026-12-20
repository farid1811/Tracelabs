---
name: offline-sync
description: Arsitektur offline-first kasir TRACE Labs — skema Dexie.js (IndexedDB), antrean transaksi offline, client_tx_id UUID v4 untuk sync idempotent anti-dobel, auto-sync saat online dan tombol "Sinkronkan Sekarang". Pakai setiap kali menyentuh src/lib/offline/, /pos, service worker, atau endpoint sync.
---

# Offline Sync

## Prinsip
- Kasir **selalu** menulis ke IndexedDB dulu, baru sync ke server. Tidak ada transaksi yang
  menunggu jaringan untuk selesai di layar.
- Server adalah sumber kebenaran katalog; perangkat adalah sumber kebenaran transaksi yang
  belum tersinkron.
- Setiap transaksi punya `client_tx_id = crypto.randomUUID()` (UUID v4) dibuat **sekali** saat
  order dibuat, tidak pernah dibuat ulang saat retry.

## Skema Dexie (`src/lib/offline/db.ts`)
```ts
class PosDB extends Dexie {
  localProducts!: Table<LocalProduct, string>;     // id; termasuk varian, modifier, harga grosir, stok terakhir
  localCategories!: Table<LocalCategory, string>;
  localCustomers!: Table<LocalCustomer, string>;
  pendingOrders!: Table<PendingOrder, string>;     // key = client_tx_id
  pendingShifts!: Table<PendingShift, string>;     // key = client_shift_id (buka/kas/tutup shift)
  meta!: Table<{ key: string; value: unknown }, string>; // lastCatalogSyncAt, businessId, outletId, plan
}
db.version(1).stores({
  localProducts: 'id, categoryId, barcode, *variantBarcodes, name',
  localCategories: 'id, sortOrder',
  localCustomers: 'id, phone, name',
  pendingOrders: 'client_tx_id, status, createdAt',
  pendingShifts: 'client_shift_id, status, createdAt',
  meta: 'key',
});
```
- Naikkan `version(n)` + `upgrade()` untuk setiap perubahan skema; jangan ubah versi lama.
- `PendingOrder`: payload order lengkap (items, payments, totals hasil `src/lib/pos`), `businessId`,
  `outletId`, `shiftId`/`client_shift_id`, `createdAt` (waktu perangkat), `status`
  (`pending` | `syncing` | `failed` | `synced`), `attempts`, `lastError`.
- Data per perangkat diikat ke `businessId`+`outletId` di `meta`; ganti bisnis/logout = hapus DB lokal
  (setelah memastikan antrean kosong atau user konfirmasi).

## Alur sync (`src/lib/offline/sync.ts`)
1. Pemicu: `window` event `online`, interval 30 detik saat online, setelah order baru dibuat,
   dan tombol **"Sinkronkan Sekarang"**. Satu proses sync berjalan sekaligus (flag/lock in-memory +
   `navigator.locks` bila tersedia untuk multi-tab).
2. Kirim shift pending dulu (order bergantung pada shift), lalu order `pending`/`failed`
   urut `createdAt`, batch maks 20 → `POST /api/sync/orders`.
3. Server (per order, dalam transaksi DB):
   - Zod parse payload; cek `business_id` milik user.
   - `INSERT ... ON CONFLICT (business_id, client_tx_id) DO NOTHING` → bila sudah ada, kembalikan
     `duplicate` dengan `order_id` lama (sukses, bukan error).
   - Hitung ulang total dengan `src/lib/pos`; jika beda dari klien → tolak `TOTAL_MISMATCH`.
   - Potong stok / bahan resep, catat `stock_movements`.
   - Respons per item: `{ client_tx_id, status: 'created' | 'duplicate' | 'rejected', order_id?, error? }`.
4. Klien: `created`/`duplicate` → tandai `synced` (hapus setelah 7 hari);
   `rejected` → `failed` + `lastError`, tampil di daftar "Gagal sinkron" (tidak di-retry otomatis
   untuk error validasi); error jaringan/5xx → tetap `pending`, backoff eksponensial (maks 5 menit).
5. Setelah antrean kosong, tarik katalog terbaru (`updated_at > lastCatalogSyncAt`).

## Aturan bisnis offline
- Stok saat offline hanya **estimasi lokal**; server tetap menerima order meski stok jadi minus
  (penjualan sudah terjadi) dan menandai stok negatif untuk ditinjau.
- Kuota transaksi trial dicek server saat sync; order yang sudah dibuat offline sebelum batas tetap
  diterima (lihat skill `plan-gating`), order baru di perangkat diblokir bila `meta.plan` menunjukkan kuota habis.
- Harga/promo memakai katalog lokal saat transaksi dibuat; server memvalidasi terhadap nilai
  `unit_price` yang dikirim (bukan harga terbaru) agar order offline tetap sah.

## UI
- Header `/pos`: `● Online` atau `● Offline — X transaksi menunggu sinkron` (X = count `pendingOrders`
  status ≠ `synced`, reaktif via `useLiveQuery`).
- Tombol "Sinkronkan Sekarang" tampil saat X > 0; menampilkan progres & hasil singkat.

## Service worker / PWA
- `app/manifest.ts` (nama, ikon, `display: standalone`, `start_url: /pos`).
- `public/sw.js`: precache app shell `/pos` + aset statis; strategi network-first untuk navigasi
  dengan fallback cache; **jangan** cache respons API mutasi. Data katalog lewat Dexie, bukan cache SW.

## Test wajib (Vitest + `fake-indexeddb`)
- Order offline tersimpan dengan `client_tx_id` unik; retry memakai id yang sama.
- Sync dua kali payload sama → server 1 order (`duplicate` pada kiriman kedua).
- Error jaringan → tetap pending; `rejected` → failed tanpa retry otomatis.
- Urutan: shift terkirim sebelum order yang merujuknya.
