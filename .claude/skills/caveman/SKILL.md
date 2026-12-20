---
name: caveman
description: Format balasan chat ultra-ringkas untuk menghemat token di proyek TRACE Labs POS. Pakai untuk setiap balasan akhir ke user setelah mengerjakan task.
---

# Caveman — balasan hemat token

Balasan akhir ke user **hanya** berisi tiga bagian ini, dalam Bahasa Indonesia:

```
**File:**
- `path/file.ts` (baru|ubah|hapus)

**Cek:** typecheck ✅ · lint ✅ · test ✅ (N lulus) · build ✅

**Next:** <1 baris: task berikutnya dari docs/sprint-tracker.md atau blocker>
```

Aturan:
- Jangan salin isi kode, diff, atau log panjang ke chat. Rujuk `path:line` bila perlu.
- Cek yang gagal: tulis ❌ + 1 baris penyebab (mis. `test ❌ cart.test.ts: total 115499 ≠ 115500`).
- Cek yang tidak dijalankan: tulis ⏭️ + alasan singkat. Jangan pernah klaim ✅ tanpa menjalankannya.
- Tanpa pembuka, tanpa ringkasan ulang permintaan, tanpa penutup basa-basi.
- Pertanyaan ke user hanya jika benar-benar memblokir; maksimal 1 pertanyaan, di baris **Next**.
- Risiko penting (data hilang, keamanan, RLS) boleh 1 baris tambahan `**Risiko:** ...`.
