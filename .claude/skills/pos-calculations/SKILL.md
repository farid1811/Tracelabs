---
name: pos-calculations
description: Aturan perhitungan uang POS TRACE Labs (keranjang, diskon, service charge, PB1/PPN inklusif/eksklusif, pembulatan kasir, split payment, kembalian, HPP, selisih shift) dalam integer Rupiah. Pakai setiap kali menulis/mengubah kode di src/lib/pos/ atau apa pun yang menghitung nominal uang.
---

# POS Calculations (integer Rupiah)

Semua fungsi di `src/lib/pos/` adalah **pure function** (tanpa I/O, tanpa `Date.now()`, tanpa DB),
dipakai bersama oleh `/pos` (offline), API Route (validasi ulang di server), dan laporan.

## Aturan dasar
- Nominal = `number` bulat Rupiah. Tidak ada desimal, tidak ada `toFixed`.
- Persentase = **basis poin** (`bps`): `1000` = 10%, `1100` = 11%, `500` = 5%.
- Konversi persen: `Math.round(amount * bps / 10000)`. Bulatkan **di setiap langkah**, bukan di akhir.
- `Math.round` pada nilai negatif membulat ke atas (`-2.5 → -2`); hitung nilai positif lalu beri tanda.
- Server **menghitung ulang** total dari item mentah; total kiriman klien hanya dibandingkan, tidak dipercaya.
- Tolak input invalid (qty ≤ 0, harga < 0, bps < 0 atau > 10000) lewat Zod sebelum masuk fungsi.

## Urutan hitung nota (wajib, satu-satunya urutan)
1. **Harga satuan item** = harga dasar (atau harga grosir tier tertinggi yang `qty >= min_qty`)
   + jumlah harga modifier.
2. **Line gross** = `unitPrice * qty`.
3. **Diskon item**: persen → `Math.round(lineGross * bps / 10000)`; nominal → apa adanya.
   Clamp `0 ≤ diskon ≤ lineGross`. `lineTotal = lineGross - itemDiscount`.
4. **Subtotal** = Σ `lineTotal`.
5. **Diskon nota** (persen/nominal/voucher) dihitung dari subtotal, clamp ≤ subtotal.
   Untuk laporan per item, alokasikan proporsional ke tiap line; sisa pembulatan masuk ke line
   terakhir agar Σ alokasi == diskon nota.
6. **Net** = `subtotal - orderDiscount`.
7. **Service charge** (opsional) = `Math.round(net * serviceBps / 10000)`.
8. **Pajak** (PB1 10% untuk F&B **atau** PPN 11% untuk retail; satu jenis per outlet):
   - Eksklusif: `tax = Math.round((net + service) * taxBps / 10000)`;
     `total = net + service + tax`.
   - Inklusif (harga sudah termasuk pajak): `base = net + service`;
     `tax = Math.round(base * taxBps / (10000 + taxBps))`; `total = base` (pajak hanya dipisahkan
     untuk struk & laporan, DPP = `base - tax`).
9. **Pembulatan kasir** (opsional, per outlet, kelipatan `100`/`500`/`1000`, mode `nearest`|`down`):
   `rounded = roundTo(total)`, `rounding = rounded - total` (boleh negatif), dicatat di kolom
   `orders.rounding`. `grandTotal = rounded`.

## Pembayaran
- `order_payments` boleh > 1 baris (split payment). Σ `amount` harus **== grandTotal** untuk status `paid`.
- Hanya metode `cash` yang punya `tendered` & `change`: `change = tendered - amount`, `tendered ≥ amount`.
- Kembalian total = Σ `change` tunai. Non-tunai tidak boleh melebihi sisa tagihan.
- Tombol cepat tunai: Uang Pas (= sisa), lalu pecahan ≥ sisa dari `[2000, 5000, 10000, 20000, 50000, 100000]`
  dan kelipatan 50.000 berikutnya; hapus duplikat.
- Sisa tagihan = `grandTotal - Σ amount` (tidak boleh < 0).

## Split bill (F&B)
- Per item: tiap pecahan dihitung ulang penuh dengan urutan di atas.
- Per nominal (bagi rata N): `share = Math.floor(grandTotal / N)`; sisa `grandTotal - share*N`
  ditambahkan ke pecahan pertama. Σ pecahan == grandTotal.

## HPP (COGS)
- Produk/varian tanpa resep: `hpp = cost * qty`.
- Dengan resep (F&B): `hppPerUnit = Σ Math.round(recipe.qty * ingredient.cost_per_unit)`;
  `qty` resep boleh desimal dalam satuan bahan (gram/ml) — simpan sebagai integer satuan terkecil
  bila memungkinkan; nominal hasilnya tetap integer.
- Modifier dengan resep ikut dijumlahkan. Laba kotor = penjualan net (sebelum pajak) − HPP.
- Laba bersih = laba kotor − beban operasional (kas keluar operasional + biaya tercatat).

## Selisih tutup shift
```
expectedCash = openingCash + Σ pembayaran cash (amount, bukan tendered) - Σ refund cash
             + cashIn - cashOut
difference   = actualCash - expectedCash   // + lebih, − kurang, 0 pas
```
Hanya metode `cash` yang masuk laci. Non-tunai dilaporkan terpisah per metode.

## Test (wajib, Vitest, 100% cabang)
File `*.test.ts` di sebelah modulnya. Minimal kasus:
- Diskon item persen & nominal, clamp diskon > harga, diskon nota proporsional (Σ alokasi tepat).
- Service + PB1 eksklusif: net 100.000, service 5%, PB1 10% → service 5.000, pajak 10.500, total 115.500.
- PPN 11% inklusif: base 111.000 → pajak 11.000, DPP 100.000, total 111.000.
- Pembulatan 100 nearest/down, termasuk nilai yang sudah bulat (rounding 0).
- Harga grosir: qty di bawah, tepat, dan di atas tiap tier.
- Split payment tunai + QRIS, tendered kurang ditolak, kembalian benar; split bill rata dengan sisa.
- HPP resep multi-bahan; selisih shift plus, minus, nol.
- Properti: total tidak pernah float (`Number.isInteger`) untuk input acak yang valid.
