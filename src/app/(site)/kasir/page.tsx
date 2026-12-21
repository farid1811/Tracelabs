import type { Metadata } from "next";
import Link from "next/link";
import { BarChart3, Check, MessageCircle, PackageSearch, ShieldCheck, Store, WifiOff, Zap } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { contactHref, contactVia } from "@/lib/contact";
import { PLANS, PLAN_CONFIG } from "@/lib/entitlements/plans";
import { formatRupiah } from "@/lib/money";

export const metadata: Metadata = {
  title: "TRACE POS — Aplikasi Kasir untuk Warung, Kafe & Toko",
  description: "Aplikasi kasir online & offline untuk UMKM F&B dan retail: stok otomatis, QRIS, struk WhatsApp, laporan untung harian. Coba gratis 14 hari tanpa kartu kredit.",
  alternates: { canonical: "/kasir" },
};

const SIGNUP = "/login?tab=daftar";

const PROBLEMS = [
  "Uang laci tidak cocok dengan catatan, dan tidak tahu kenapa.",
  "Barang laris tiba-tiba habis, pembeli pulang dengan tangan kosong.",
  "Omzet ramai tapi tidak yakin sebenarnya untung berapa.",
  "Internet putus, kasir berhenti, antrean menumpuk.",
];

const BENEFITS = [
  { icon: Zap, title: "Kasir cepat", text: "Cari, scan barcode, atau ketuk foto produk. Tombol Uang Pas langsung selesai, struk tercetak sendiri." },
  { icon: WifiOff, title: "Tetap jalan tanpa internet", text: "Transaksi tersimpan di perangkat dan terkirim otomatis begitu sinyal kembali. Tidak ada yang dobel." },
  { icon: ShieldCheck, title: "Penjaga Kasir", text: "Diberi tahu bila hari ini banyak pembatalan, diskon manual, atau kas kurang saat tutup shift." },
  { icon: PackageSearch, title: "Restok Pintar", text: "Tahu barang mana yang habis dalam berapa hari, berapa yang perlu dibeli, lalu kirim daftar belanja ke WA." },
  { icon: BarChart3, title: "Laporan untung, bukan cuma omzet", text: "Untung kotor & bersih per hari, produk terlaris, dan ringkasan malam yang bisa dikirim ke WhatsApp." },
  { icon: Store, title: "Untuk F&B dan retail", text: "Meja, dapur, topping & resep untuk kafe. Grosir, varian ukuran/warna & barcode untuk toko." },
];

const FAQ = [
  { q: "Perlu beli alat khusus?", a: "Tidak. Bisa dipakai di HP, tablet, atau laptop yang sudah ada. Printer struk Bluetooth dan scanner barcode bersifat opsional." },
  { q: "Kalau internet mati bagaimana?", a: "Kasir tetap bisa jualan. Transaksi disimpan di perangkat dan dikirim otomatis saat online lagi." },
  { q: "Apakah terima QRIS dan transfer?", a: "Ya. Pasang gambar QRIS dan rekening bank Anda, pelanggan bayar langsung ke rekening Anda. Tunai, kartu, dan bayar campur juga bisa." },
  { q: "Data produk saya banyak, harus input satu-satu?", a: "Tidak. Pilih contoh menu saat daftar, atau impor dari file Excel/CSV sekaligus." },
  { q: "Setelah masa coba habis?", a: "Data Anda tetap aman. Pilih paket untuk lanjut berjualan; pembayaran lewat transfer atau QRIS." },
];

export default function PosLandingPage() {
  const wa = contactHref("Halo TRACE, saya ingin tanya tentang aplikasi kasir TRACE POS.");
  return (
    <main id="main-content" className="flex flex-1 flex-col bg-white text-[#101828]">
      <section aria-labelledby="hero" className="border-b border-[#DCE4EE] bg-[#F4F7FB]">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-2 lg:items-center lg:px-8">
          <Reveal>
            <p className="text-sm font-semibold text-[#0E7490]">Aplikasi kasir untuk UMKM Indonesia</p>
            <h1 id="hero" className="mt-3 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Jualan lebih cepat, stok tidak kebobolan, untung kelihatan tiap malam.
            </h1>
            <p className="mt-4 max-w-xl text-lg text-[#334155]">
              TRACE POS untuk warung, kafe, dan toko. Bisa dipakai tanpa internet, terima QRIS, dan kirim laporan ke WhatsApp.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={SIGNUP} className="inline-flex min-h-12 items-center rounded-lg bg-[#0E7490] px-6 text-base font-semibold text-white hover:bg-[#0B5E75]">
                Coba Gratis 14 Hari
              </Link>
              <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-[#C5D2E0] bg-white px-6 text-base font-semibold hover:border-[#0E7490]">
                <MessageCircle className="h-5 w-5 text-[#177a42]" aria-hidden /> Tanya via {contactVia()}
              </a>
            </div>
            <p className="mt-3 text-sm text-[#475569]">Tanpa kartu kredit. Sudah punya akun? <Link href="/login" className="font-semibold text-[#0E7490] underline">Masuk</Link></p>
          </Reveal>
          <Reveal delay={120} className="rounded-2xl border border-[#DCE4EE] bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-[#475569]">Laporan malam ini</p>
            <p className="mt-2 text-3xl font-bold tabular-nums">Rp 2.450.000</p>
            <p className="text-sm text-[#177a42]">86 transaksi · naik 12% dari kemarin</p>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg bg-[#F4F7FB] p-3"><dt className="text-[#475569]">Untung kotor</dt><dd className="font-semibold tabular-nums">Rp 1.020.000</dd></div>
              <div className="rounded-lg bg-[#F4F7FB] p-3"><dt className="text-[#475569]">Terlaris</dt><dd className="font-semibold">Es Kopi Susu (41)</dd></div>
              <div className="rounded-lg bg-amber-50 p-3"><dt className="text-[#475569]">Restok</dt><dd className="font-semibold">Susu UHT habis ±2 hari</dd></div>
              <div className="rounded-lg bg-[#F4F7FB] p-3"><dt className="text-[#475569]">Selisih kas</dt><dd className="font-semibold">Rp 0, aman</dd></div>
            </dl>
            <p className="mt-3 text-xs text-[#475569]">Contoh tampilan. Angka mengikuti data toko Anda.</p>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="masalah" className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <Reveal>
          <h2 id="masalah" className="text-2xl font-bold sm:text-3xl">Masalah yang sering dialami pemilik usaha</h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {PROBLEMS.map((p) => <li key={p} className="rounded-xl border border-[#DCE4EE] p-4 text-[#334155]">{p}</li>)}
          </ul>
        </Reveal>
      </section>

      <section aria-labelledby="fitur" className="bg-[#F4F7FB] py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 id="fitur" className="text-2xl font-bold sm:text-3xl">Yang Anda dapat</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {BENEFITS.map((b, i) => (
              <Reveal key={b.title} delay={i * 60} className="rounded-xl border border-[#DCE4EE] bg-white p-5">
                <b.icon className="h-6 w-6 text-[#0E7490]" aria-hidden />
                <h3 className="mt-3 font-semibold">{b.title}</h3>
                <p className="mt-1 text-sm text-[#334155]">{b.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="harga" aria-labelledby="harga-title" className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6 lg:px-8">
        <h2 id="harga-title" className="text-2xl font-bold sm:text-3xl">Harga</h2>
        <p className="mt-2 text-[#334155]">Mulai gratis 14 hari. Bayar bulanan, bisa ganti paket kapan saja.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PLANS.map((p) => {
            const c = PLAN_CONFIG[p];
            const lim = (n: number | null, unit: string) => (n === null ? `${unit} tanpa batas` : `${n} ${unit}`);
            return (
              <Reveal key={p} className={`flex flex-col rounded-xl border p-5 ${p === "growing" ? "border-[#0E7490] ring-2 ring-[#0E7490]/20" : "border-[#DCE4EE]"}`}>
                <h3 className="font-semibold">{c.label}</h3>
                <p className="mt-2 text-2xl font-bold tabular-nums">{c.priceMonthly ? formatRupiah(c.priceMonthly) : "Gratis"}</p>
                <p className="text-sm text-[#475569]">{c.trialDays ? `${c.trialDays} hari` : "per bulan"}</p>
                <ul className="mt-4 flex-1 space-y-1.5 text-sm text-[#334155]">
                  {[lim(c.limits.outlets, "outlet"), lim(c.limits.users, "pengguna"), lim(c.limits.products, "produk"), lim(c.limits.transactionsPerMonth, "transaksi/bulan")].map((t) => (
                    <li key={t} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#177a42]" aria-hidden />{t}</li>
                  ))}
                </ul>
                <Link href={SIGNUP} className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#0E7490] px-4 text-sm font-semibold text-white hover:bg-[#0B5E75]">
                  {p === "trial" ? "Mulai Coba Gratis" : `Coba dulu, lalu pilih ${c.label}`}
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="faq" className="bg-[#F4F7FB] py-14">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 id="faq" className="text-2xl font-bold sm:text-3xl">Pertanyaan umum</h2>
          <div className="mt-6 space-y-3">
            {FAQ.map((f) => (
              <details key={f.q} className="rounded-xl border border-[#DCE4EE] bg-white p-4">
                <summary className="min-h-6 cursor-pointer font-semibold">{f.q}</summary>
                <p className="mt-2 text-[#334155]">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="cta" className="mx-auto w-full max-w-6xl px-4 py-14 text-center sm:px-6 lg:px-8">
        <h2 id="cta" className="text-2xl font-bold sm:text-3xl">Siap jualan lebih rapi?</h2>
        <p className="mt-2 text-[#334155]">Daftar 2 menit, langsung dapat contoh menu supaya bisa coba transaksi.</p>
        <Link href={SIGNUP} className="mt-6 inline-flex min-h-12 items-center rounded-lg bg-[#0E7490] px-6 text-base font-semibold text-white hover:bg-[#0B5E75]">
          Coba Gratis 14 Hari
        </Link>
        <p className="mt-8 text-sm text-[#64748B]">
          TRACE POS dibangun dan dioperasikan oleh <Link href="/" className="font-semibold text-[#0E7490] hover:underline">TRACE Labs</Link>.{" "}
          <Link href="/services/saas-product-development" className="font-semibold text-[#0E7490] hover:underline">Lihat cara kami membangun produk SaaS</Link>
        </p>
      </section>
    </main>
  );
}
