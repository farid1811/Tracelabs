# Template email Supabase Auth (Bahasa Indonesia)

Aplikasi memakai **kode OTP 6 digit** untuk verifikasi pendaftaran dan lupa kata sandi.
Template bawaan Supabase hanya berisi link (tanpa kode), jadi kedua template di bawah wajib
ditempel di **Supabase Dashboard → Authentication → Emails → Templates**, lalu **Save**.

Syarat lain (Authentication → Sign In / Providers → Email):
- **Confirm email: ON**
- **Email OTP Length: 6** (bawaan 6)
- Email OTP Expiration: 3600 detik (bawaan) sudah cukup.

`{{ .Token }}` = kode 6 digit. Link `{{ .ConfirmationURL }}` disertakan sebagai cadangan
untuk pendaftaran (dibuka di browser yang sama → langsung masuk lewat `/auth/callback`).

---

## 1. Confirm signup

**Subject:** `Kode verifikasi TRACE POS: {{ .Token }}`

```html
<div style="font-family:Arial,Helvetica,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#0f172a">
  <h2 style="margin:0 0 8px">Selamat datang di TRACE POS</h2>
  <p style="margin:0 0 16px;color:#475569">Masukkan kode berikut di halaman pendaftaran untuk mengaktifkan akun Anda:</p>
  <p style="font-size:32px;font-weight:700;letter-spacing:8px;text-align:center;background:#f1f5f9;border-radius:12px;padding:16px;margin:0 0 16px">{{ .Token }}</p>
  <p style="margin:0 0 16px;color:#475569">Kode berlaku 1 jam. Atau klik tombol di bawah dari perangkat yang sama:</p>
  <p style="text-align:center;margin:0 0 24px"><a href="{{ .ConfirmationURL }}" style="display:inline-block;background:#0e7490;color:#fff;text-decoration:none;font-weight:600;padding:12px 20px;border-radius:8px">Aktifkan Akun</a></p>
  <p style="margin:0;font-size:12px;color:#94a3b8">Tidak merasa mendaftar? Abaikan email ini.</p>
</div>
```

## 2. Reset Password

**Subject:** `Kode atur ulang kata sandi TRACE POS: {{ .Token }}`

```html
<div style="font-family:Arial,Helvetica,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#0f172a">
  <h2 style="margin:0 0 8px">Atur ulang kata sandi</h2>
  <p style="margin:0 0 16px;color:#475569">Masukkan kode berikut di halaman <b>Lupa Kata Sandi</b>, lalu buat kata sandi baru:</p>
  <p style="font-size:32px;font-weight:700;letter-spacing:8px;text-align:center;background:#f1f5f9;border-radius:12px;padding:16px;margin:0 0 16px">{{ .Token }}</p>
  <p style="margin:0 0 16px;color:#475569">Kode berlaku 1 jam dan hanya bisa dipakai sekali.</p>
  <p style="margin:0;font-size:12px;color:#94a3b8">Tidak meminta reset? Abaikan email ini, kata sandi Anda tidak berubah.</p>
</div>
```
