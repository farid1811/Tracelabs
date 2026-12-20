# Design — TRACE Labs POS

## 1. Identitas Visual (Midnight-Blue)
| Token | Hex | Pakai untuk |
|---|---|---|
| `--navy-900` | `#0F172A` | sidebar backoffice, header `/pos`, teks utama gelap |
| `--navy-800` | `#1E293B` | permukaan gelap sekunder, hover sidebar, KDS background |
| `--accent` | `#2563EB` | tombol utama (Bayar, Simpan), link, fokus |
| `--surface` | `#F8FAFC` | latar area baca |
| `--card` | `#FFFFFF` | kartu, panel keranjang, modal |
| `--border` | `#E2E8F0` | garis pemisah, border input |
| `--success` | `#059669` | Online, lunas, stok aman, selisih 0 |
| `--warning` | `#D97706` | stok menipis, menunggu sinkron, trial hampir habis |
| `--danger` | `#DC2626` | Offline, void, selisih minus, stok habis |

- Teks di atas navy: `#FFFFFF` / `#CBD5E1`. Teks sekunder di atas putih: `#475569` (kontras ≥ 4.5:1).
- Daftarkan token di `@theme` Tailwind v4 (`globals.css`), jangan hardcode hex di komponen.
- Font: Inter (`next/font`). Ikon: Lucide, ukuran 20px (24px di tombol `/pos`).
- Radius 8px (kartu 12px). Bayangan minimal; hierarki lewat warna & spasi.

## 2. Format Angka
- Rupiah: `Rp 25.000` — `Intl.NumberFormat('id-ID')` + prefix `Rp ` (spasi), tanpa desimal.
- Semua angka uang/qty/stok memakai `tabular-nums` (`font-variant-numeric: tabular-nums`),
  rata kanan di tabel & keranjang.
- Negatif: `-Rp 5.000` berwarna `--danger`.
- Tanggal: `20 Des 2026, 14.05` (locale `id-ID`).

## 3. Layar Kasir `/pos`
Full-screen, tanpa sidebar backoffice, tanpa pop-up berbelit.

### Tablet 1024px landscape (utama)
```
┌──────────────────────── header navy 56px ───────────────────────────┐
│ Outlet · Kasir · Shift   [● Online | ● Offline — 3 transaksi menunggu sinkron]  [Sinkronkan] │
├──────────────── 65% ───────────────────┬──────────── 35% ───────────┤
│ [ Cari / scan barcode .............. ] │ Tipe order (F&B) / Pelanggan│
│ [Semua][Makanan][Minuman][...] chip     │ ─ item ─ qty ± ─ Rp ─       │
│ ┌────┐┌────┐┌────┐┌────┐               │ ...                         │
│ │prod││prod││prod││prod│ grid 4 kolom   │ Subtotal / Diskon / Service │
│ └────┘└────┘└────┘└────┘               │ Pajak / Pembulatan          │
│                                         │ TOTAL (besar, tabular)      │
│                                         │ [ Bayar Rp 54.000 ] ≥52px   │
└─────────────────────────────────────────┴─────────────────────────────┘
```
- Kartu produk: nama (2 baris maks), harga, badge stok menipis/habis; tap = tambah 1.
  F&B: produk ber-modifier membuka sheet modifier sederhana.
- Search selalu fokus; USB scanner menambah item langsung (beep/flash hijau, gagal = merah).
- Tombol utama & aksi keranjang tinggi minimal **52px**, target sentuh ≥ 44px.
- Bayar: satu panel (bukan wizard): pilih metode, tombol nominal cepat (Uang Pas, 50rb, 100rb),
  kembalian tampil besar, "Tambah Metode" untuk split payment.

### HP 375px
- Grid produk 2 kolom full layar; keranjang jadi bar bawah sticky
  ("3 item · Rp 54.000  [Lihat & Bayar]") yang membuka sheet keranjang penuh.

### Indikator koneksi
- `● Online` hijau; `● Offline — X transaksi menunggu sinkron` merah/kuning; selalu terlihat
  di header. Tombol "Sinkronkan Sekarang" muncul saat antrean > 0.

## 4. KDS `/kds`
Latar `#1E293B`, kartu tiket putih per order (nomor, meja/tipe, waktu tunggu berwarna:
hijau < 10 mnt, kuning < 20, merah ≥ 20), tombol besar "Mulai" → "Siap".

## 5. Backoffice
Sidebar navy kiri (collapsible di < 1024px), konten `--surface`, kartu `--card`.
Menu: Dashboard, Produk & Stok, Transaksi & Shift, Pelanggan & Promo, Laporan Keuangan,
Karyawan, Gudang & PO, Pengaturan (Outlet, Paket Langganan).

## 6. Pola UI Feature Gating
- Fitur di luar paket **tetap tampil** di menu/tombol dengan badge paket minimum
  (`Growing` biru, `Enterprise` navy) + ikon gembok kecil.
- Klik → modal "Fitur ini tersedia di paket Growing": tabel perbandingan paket singkat,
  sorotan paket minimum, tombol "Lihat Paket". Di mode dev/demo ada tombol
  "Simulasikan Upgrade" yang mengganti paket via switcher.
- Kuota (produk/transaksi/outlet/user): progress bar di pengaturan; saat ≥ 80% banner kuning,
  saat penuh aksi ditolak dengan modal yang sama.
- Respons server 403 `PLAN_UPGRADE_REQUIRED` selalu dipetakan ke modal ini (bukan error mentah).

## 7. Bahasa & Mikrocopy
100% Bahasa Indonesia, kalimat pendek, kata kerja jelas: "Bayar", "Simpan Bill", "Tutup Shift",
"Kembalian", "Stok Menipis", "Sinkronkan Sekarang". Error menyebut solusi
("Stok habis. Ubah jumlah atau pilih varian lain.").

## 8. Aksesibilitas
Kontras teks ≥ 4.5:1, fokus terlihat (`ring-2 ring-[--accent]`), semua aksi bisa via keyboard
(F2 cari, F9 bayar, Esc tutup panel), status tidak hanya ditandai warna (ikon + teks).
