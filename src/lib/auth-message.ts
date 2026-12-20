/** Pesan error Supabase Auth → Bahasa Indonesia untuk owner/kasir. Pesan mentah tidak pernah diteruskan. */
export function authMessage(e: { code?: string; message?: string; status?: number }) {
  const k = `${e.code ?? ""} ${e.message ?? ""}`;
  if (/invalid_credentials|Invalid login credentials/i.test(k)) return "Email atau kata sandi salah.";
  if (/email_not_confirmed|not confirmed/i.test(k)) return "Email belum dikonfirmasi. Buka link konfirmasi yang kami kirim ke email Anda (cek juga folder Spam/Promosi).";
  if (/user_already_exists|already registered/i.test(k)) return "Email sudah terdaftar. Silakan masuk.";
  if (e.status === 429 || /rate_limit|rate limit/i.test(k)) return "Terlalu banyak percobaan dalam waktu singkat. Tunggu beberapa menit lalu coba lagi, atau hubungi kami lewat WhatsApp.";
  if (/weak_password|password/i.test(k)) return "Kata sandi terlalu lemah. Gunakan minimal 8 karakter campuran huruf dan angka.";
  if (/email_address_invalid|email_address_not_authorized|invalid|not authorized/i.test(k)) return "Email tidak bisa dipakai untuk mendaftar. Periksa penulisan atau gunakan email lain.";
  if (/signup_disabled/i.test(k)) return "Pendaftaran sedang ditutup sementara. Hubungi kami lewat WhatsApp.";
  return "Gagal memproses. Periksa koneksi lalu coba lagi.";
}
