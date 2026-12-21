import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SERVICE_CATEGORIES } from "@/lib/constants";
import { contactHref, contactVia } from "@/lib/contact";
import { PLANS, PLAN_CONFIG } from "@/lib/entitlements/plans";
import { SERVICE_DETAILS } from "@/lib/service-details";

export const metadata: Metadata = {
  title: { absolute: "TRACE Labs — Studio Rekayasa Perangkat Lunak untuk Bisnis" },
  description: "TRACE Labs membangun sistem web, analitik data, otomasi proses, dan produk SaaS untuk bisnis, termasuk TRACE POS, aplikasi kasir untuk UMKM F&B dan retail.",
  alternates: { canonical: "/" },
};

const HEADING = "font-[family-name:var(--font-heading)] tracking-tight text-[#0F172A]";
const num = (i: number) => String(i + 1).padStart(2, "0");

const POS_FACTS = [
  ["Tetap jalan tanpa internet", "Transaksi disimpan di perangkat dan dikirim otomatis saat online, tanpa tercatat dobel."],
  ["Scan barcode & foto produk", "Kasir mencari, memindai, atau mengetuk produk; struk bisa dicetak atau dikirim lewat WhatsApp."],
  ["Penjaga Kasir", "Menandai pembatalan, diskon manual, dan selisih kas saat tutup shift, per kasir."],
  ["Restok Pintar", "Memperkirakan barang yang habis dalam beberapa hari dan berapa yang perlu dibeli."],
] as const;

const STAGES = [
  ["Audit Masalah", "Kami pelajari alur kerja, data, dan sistem yang berjalan sekarang, lalu sepakati satu masalah yang paling layak diselesaikan dulu."],
  ["Arsitektur", "Skema data, daftar layar, dan prototipe yang divalidasi pengguna sebelum kode produksi ditulis."],
  ["Build & Uji Nyata", "Dikerjakan per modul dan dirilis bertahap; diuji dengan data dan pengguna Anda, bukan hanya di laptop kami."],
  ["Serah Terima Penuh", "Kode, database, akses hosting, dan dokumentasi atas nama Anda, lengkap dengan pendampingan setelah dipakai."],
] as const;

const BTN = "inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-6 text-sm font-semibold transition-colors duration-150";

export default function HomePage() {
  const wa = contactHref("Halo TRACE Labs, saya ingin diskusi proyek. Kebutuhan saya: ");
  const plans = PLANS.map((p) => PLAN_CONFIG[p].label).join(" · ");

  return (
    <main id="main-content" className="flex-1 bg-white text-[#0F172A]">
      {/* 1. Hero */}
      <section aria-labelledby="hero-title" className="border-b border-slate-200 bg-[#F8FAFC]">
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-20 lg:px-8">
          <Reveal>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#0E7490]">TRACE Labs · Studio rekayasa perangkat lunak</p>
            <h1 id="hero-title" className={`mt-5 max-w-5xl text-4xl font-bold leading-[1.08] sm:text-6xl ${HEADING}`}>
              Software yang dipakai setiap hari,
              <span className="block text-[#0E7490]">bukan sekadar tampil di presentasi.</span>
            </h1>
          </Reveal>
          <Reveal delay={60}>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Kami membangun sistem web, analitik data, otomasi proses, dan produk SaaS untuk bisnis. Dimulai dari memahami alur kerja Anda, diakhiri dengan kode dan data yang sepenuhnya milik Anda.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href={wa} target="_blank" rel="noopener noreferrer" className={`${BTN} bg-[#0F172A] text-white hover:bg-[#0E7490]`}>
                Diskusi Proyek <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
              <Link href="/kasir" className={`${BTN} border border-slate-300 bg-white hover:border-[#0891B2] hover:text-[#0E7490]`}>
                Lihat TRACE POS
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 2. Layanan */}
      <section aria-labelledby="layanan-title" className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <Reveal className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-slate-500">Layanan</p>
            <h2 id="layanan-title" className={`mt-3 text-3xl font-bold sm:text-4xl ${HEADING}`}>Enam bidang kerja, satu cara kerja.</h2>
            <p className="mt-4 leading-relaxed text-slate-600">
              Setiap halaman layanan menjelaskan masalah yang kami bereskan, apa yang diserahkan, estimasi durasi, dan kapan layanan itu belum Anda perlukan.
            </p>
            <Link href="/services" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E7490] hover:underline">
              Semua layanan <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </Reveal>
        <ol className="border-b border-slate-200 lg:col-span-8">
          {SERVICE_CATEGORIES.map((c, i) => (
            <Reveal as="li" key={c.slug} delay={i * 60} className="border-t border-slate-200">
              <Link href={`/services/${c.slug}`} className="group grid grid-cols-[2.5rem_1fr_auto] items-start gap-4 px-2 py-6 transition-colors duration-150 hover:bg-[#F8FAFC] sm:grid-cols-[3.5rem_1fr_auto] sm:px-4">
                <span className="pt-1 font-mono text-sm tabular-nums text-slate-400 group-hover:text-[#0E7490]">{c.number}</span>
                <span>
                  <span className={`block text-lg font-semibold sm:text-xl ${HEADING}`}>{c.title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-slate-600">{SERVICE_DETAILS[c.slug].summary}</span>
                </span>
                <ArrowRight className="mt-1.5 h-5 w-5 text-slate-400 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#0E7490]" aria-hidden />
              </Link>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* 3. Produk unggulan */}
      <section aria-labelledby="pos-title" className="bg-[#0F172A] text-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:gap-16 lg:px-8">
          <Reveal className="lg:col-span-5">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#22D3EE]">Produk unggulan</p>
            <h2 id="pos-title" className="mt-3 font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight sm:text-4xl">TRACE POS</h2>
            <p className="mt-4 leading-relaxed text-slate-300">
              Aplikasi kasir dan backoffice untuk UMKM F&B dan retail yang kami bangun dan operasikan sendiri. Bukti nyata cara TRACE Labs bekerja: offline-first, data tiap bisnis dipisahkan di database, dan setiap paket dicek di server.
            </p>
            <p className="mt-4 text-sm text-slate-400">
              Tersedia 4 paket: <span className="text-slate-200">{plans}</span>.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/kasir" className={`${BTN} bg-[#0891B2] text-white hover:bg-[#0E7490]`}>
                Pelajari TRACE POS <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link href="/login" className={`${BTN} border border-white/25 hover:border-white`}>
                Masuk POS
              </Link>
            </div>
          </Reveal>
          <dl className="grid gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:col-span-7">
            {POS_FACTS.map(([title, text], i) => (
              <Reveal key={title} delay={i * 60} className="bg-[#0F172A] p-6">
                <dt className="flex items-baseline gap-3 font-semibold">
                  <span className="font-mono text-xs tabular-nums text-[#22D3EE]">{num(i)}</span>
                  {title}
                </dt>
                <dd className="mt-2 text-sm leading-relaxed text-slate-400">{text}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      {/* 4. Cara kerja */}
      <section aria-labelledby="cara-kerja-title" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-slate-500">Cara kerja</p>
          <h2 id="cara-kerja-title" className={`mt-3 max-w-2xl text-3xl font-bold sm:text-4xl ${HEADING}`}>Empat tahap, dengan hasil yang bisa diperiksa di tiap tahap.</h2>
        </Reveal>
        <ol className="mt-10 grid divide-y divide-slate-200 rounded-xl border border-slate-200 md:grid-cols-4 md:divide-x md:divide-y-0">
          {STAGES.map(([title, text], i) => (
            <Reveal as="li" key={title} delay={i * 60} className="p-6">
              <p className="font-mono text-xs tabular-nums text-[#0E7490]">{num(i)}</p>
              <h3 className={`mt-3 text-lg font-semibold ${HEADING}`}>{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{text}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* 5. Penutup */}
      <section aria-labelledby="cta-title" className="border-t border-slate-200 bg-[#F8FAFC]">
        <Reveal className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-16 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8">
          <div className="max-w-2xl">
            <h2 id="cta-title" className={`text-3xl font-bold sm:text-4xl ${HEADING}`}>Ada proses yang masih manual?</h2>
            <p className="mt-3 leading-relaxed text-slate-600">Ceritakan alur kerjanya. Kami bantu menilai apa yang perlu dibangun, dan jujur bila belum perlu dibangun.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a href={wa} target="_blank" rel="noopener noreferrer" className={`${BTN} bg-[#0F172A] text-white hover:bg-[#0E7490]`}>
              Diskusi via {contactVia()} <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
            <Link href="/contact" className={`${BTN} border border-slate-300 bg-white hover:border-[#0891B2] hover:text-[#0E7490]`}>
              Isi formulir kontak
            </Link>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
