/** Pesan error Supabase Auth → Bahasa Indonesia untuk owner/kasir. Pesan mentah tidak pernah diteruskan. */
export function authMessage(e: { code?: string; message?: string; status?: number }) {
  const k = `${e.code ?? ""} ${e.message ?? ""}`;
  if (/otp_expired|otp_disabled|token has expired|token.*invalid|invalid.*(otp|token)/i.test(k)) return "Kode salah atau sudah kedaluwarsa. Periksa lagi kode di email, atau tekan Kirim Ulang Kode.";
  const wait = k.match(/after (\d+) seconds?/i);
  if (wait) return `Tunggu ${wait[1]} detik sebelum meminta kode baru.`;
  if (/same_password|different from the old/i.test(k)) return "Kata sandi baru harus berbeda dari kata sandi lama.";
  if (/invalid_credentials|Invalid login credentials/i.test(k)) return "Email atau kata sandi salah.";
  if (/email_not_confirmed|not confirmed/i.test(k)) return "Email belum dikonfirmasi. Masukkan kode 6 digit yang kami kirim ke email Anda (cek juga folder Spam/Promosi).";
  if (/user_already_exists|already registered/i.test(k)) return "Email sudah terdaftar. Silakan masuk.";
  if (e.status === 429 || /rate_limit|rate limit/i.test(k)) return "Terlalu banyak percobaan dalam waktu singkat. Tunggu beberapa menit lalu coba lagi, atau hubungi kami lewat WhatsApp.";
  if (/weak_password|password/i.test(k)) return "Kata sandi terlalu lemah. Gunakan minimal 8 karakter campuran huruf dan angka.";
  if (/email_address_invalid|email_address_not_authorized|invalid|not authorized/i.test(k)) return "Email tidak bisa dipakai untuk mendaftar. Periksa penulisan atau gunakan email lain.";
  if (/signup_disabled/i.test(k)) return "Pendaftaran sedang ditutup sementara. Hubungi kami lewat WhatsApp.";
  // SMTP gagal (kredensial/kuota) → Supabase membalas 500 unexpected_failure
  if ((e.status ?? 0) >= 500 || /unexpected_failure|sending.*email|smtp/i.test(k)) return "Email belum bisa dikirim saat ini. Coba lagi beberapa menit lagi atau hubungi kami lewat WhatsApp.";
  return "Gagal memproses. Periksa koneksi lalu coba lagi.";
}
