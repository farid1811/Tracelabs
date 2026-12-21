import { SERVICE_CATEGORIES } from "./constants";

/** Empat tahap kerja yang sama untuk semua layanan; isi & durasinya berbeda per layanan. */
export const PHASES = ["Discovery & Audit", "Arsitektur & Prototipe", "Implementasi & Uji Coba", "Serah Terima & Pendampingan"] as const;

type Item = [title: string, detail: string];

export type ServiceDetail = {
  /** 1 kalimat untuk daftar layanan di beranda. */
  summary: string;
  /** 2 kalimat: masalah operasional yang diselesaikan. */
  lead: string;
  metaDescription: string;
  /** Estimasi total, ditetapkan ulang setelah Discovery. */
  estimate: string;
  problems: [Item, Item, Item];
  deliverables: Item[];
  /** [durasi, apa yang dikerjakan] per tahap PHASES. */
  phases: [Item, Item, Item, Item];
  stack: Item[];
  fitFor: string[];
  notFor: string[];
  /** Fakta yang benar-benar ada di TRACE POS (repo ini). */
  proof: string[];
};

export const SERVICE_DETAILS: Record<string, ServiceDetail> = {
  "software-web-development": {
    summary: "Aplikasi web dan sistem internal pengganti spreadsheet dan formulir manual, dengan kode yang Anda miliki penuh.",
    lead: "Kami membangun aplikasi web dan sistem internal untuk menggantikan alur kerja yang masih berjalan di spreadsheet, grup WhatsApp, dan formulir kertas. Hasilnya satu sistem dengan database yang jelas, hak akses per peran, dan kode yang bisa dirawat tim lain setelah serah terima.",
    metaDescription: "Pengembangan aplikasi web dan sistem internal dengan Next.js, TypeScript, dan PostgreSQL: skema database, API, hak akses, unit test, dan akses repo penuh.",
    estimate: "8–18 minggu",
    problems: [
      ["Data operasional disalin bolak-balik antar spreadsheet", "Setiap cabang atau admin punya versi file sendiri. Rekap akhir bulan berarti menggabungkan file secara manual dan menebak angka mana yang benar."],
      ["Aplikasi lama tidak bisa diubah", "Sistem dari vendor sebelumnya tidak punya dokumentasi dan kodenya tidak bisa diakses. Menambah satu kolom saja harus menunggu atau membayar ulang."],
      ["Pekerjaan berhenti saat sinyal hilang", "Kasir, gudang, atau petugas lapangan tidak bisa mencatat saat internet putus. Data yang diketik ulang belakangan sering dobel atau terlewat."],
    ],
    deliverables: [
      ["Skema database PostgreSQL", "Tabel, relasi, indeks, dan migrasi SQL berurutan, termasuk Row Level Security bila sistem dipakai banyak cabang atau tenant."],
      ["Aplikasi web Next.js + TypeScript", "Halaman responsif untuk desktop dan ponsel; setiap endpoint API memvalidasi input sebelum menyentuh database."],
      ["Kontrak API terdokumentasi", "Daftar endpoint, format request/response, dan kode error yang konsisten untuk integrasi berikutnya."],
      ["Unit test untuk logika berisiko", "Perhitungan uang, hak akses, dan sinkronisasi diuji otomatis sebelum setiap rilis."],
      ["Repo Git & akses deploy penuh", "Kode, riwayat commit, dan akun hosting atas nama Anda. Tidak ada akses yang hanya dipegang kami."],
      ["Dokumen serah terima", "Cara menjalankan secara lokal, variabel lingkungan, prosedur deploy, serta backup dan restore database."],
    ],
    phases: [
      ["1–2 minggu", "Wawancara pengguna, petakan alur kerja yang berjalan sekarang, dan inventaris data serta sistem lama."],
      ["1–2 minggu", "Skema database, daftar layar, dan prototipe klik yang divalidasi pengguna sebelum kode ditulis."],
      ["4–10 minggu", "Pengembangan per modul dengan rilis staging tiap 1–2 minggu dan uji coba bersama pengguna nyata."],
      ["2–4 minggu", "Migrasi data, pelatihan pengguna, dan pendampingan perbaikan setelah sistem dipakai harian."],
    ],
    stack: [
      ["Frontend", "Next.js, React, TypeScript, Tailwind CSS"],
      ["Backend & data", "PostgreSQL, Supabase (Auth, RLS), REST API, Zod"],
      ["Offline & mobile", "PWA, IndexedDB (Dexie)"],
      ["Kualitas & rilis", "Vitest, Playwright, Git, Vercel"],
    ],
    fitFor: [
      "Proses inti bisnis sudah jelas, tapi masih dijalankan lewat spreadsheet dan chat.",
      "Anda butuh hak akses berbeda untuk pemilik, admin, dan staf.",
      "Anda ingin memiliki kode dan data sepenuhnya, bukan menyewa sistem tertutup.",
    ],
    notFor: [
      "Kebutuhan Anda sudah dipenuhi aplikasi siap pakai dengan biaya langganan bulanan. Pakai itu dulu.",
      "Proses bisnis masih berubah setiap minggu. Rapikan prosesnya dulu lewat Digital Consulting.",
      "Yang dibutuhkan hanya website profil beberapa halaman.",
    ],
    proof: [
      "Dibangun dengan Next.js App Router, TypeScript strict, dan Supabase PostgreSQL.",
      "Kasir tetap bisa bertransaksi saat offline: transaksi disimpan di IndexedDB lalu disinkronkan otomatis dengan client_tx_id agar tidak tercatat dobel.",
      "Setiap API Route memvalidasi input dengan Zod; data antar bisnis dipisahkan Row Level Security di database.",
      "Logika uang (pajak, kembalian, HPP, selisih kas shift) diuji dengan Vitest sebelum rilis.",
    ],
  },

  "data-analytics-bi": {
    summary: "Data POS, marketplace, dan Excel disatukan ke dashboard yang angkanya bisa ditelusuri ke transaksi asal.",
    lead: "Kami menyatukan data penjualan, stok, dan keuangan yang tersebar di POS, marketplace, dan file Excel ke satu sumber yang konsisten. Dari sana kami bangun dashboard dan laporan otomatis yang angkanya bisa ditelusuri sampai ke transaksi asal.",
    metaDescription: "Data analytics dan BI: pipeline ETL dari POS, marketplace, dan Excel ke satu database, dashboard interaktif, laporan otomatis, dan kamus metrik yang jelas.",
    estimate: "7–12 minggu",
    problems: [
      ["Angka penjualan berbeda di setiap laporan", "POS, marketplace, dan Excel admin mencatat hal yang sama dengan format berbeda. Rapat bulanan habis untuk memperdebatkan angka mana yang benar."],
      ["Laporan disusun manual setiap minggu", "Seseorang menyalin data, membersihkannya, lalu membuat grafik yang sama berulang kali. Saat orang itu cuti, laporan berhenti."],
      ["Omzet naik, tapi untungnya tidak jelas", "HPP, diskon, dan potongan platform tidak tercatat di tempat yang sama, sehingga produk paling laku belum tentu yang paling menguntungkan."],
    ],
    deliverables: [
      ["Pipeline ETL terjadwal", "Skrip penarikan data dari POS, marketplace, dan spreadsheet ke satu database, dengan log untuk setiap proses."],
      ["Model data", "Tabel fakta dan dimensi (transaksi, produk, cabang, tanggal) dengan definisi metrik tertulis."],
      ["Dashboard interaktif", "Penjualan, margin, stok, dan tren per cabang atau produk dengan filter tanggal; nyaman dibuka di ponsel."],
      ["Laporan otomatis", "Ringkasan harian atau mingguan dikirim ke email atau WhatsApp tanpa disusun manual."],
      ["Kamus data", "Definisi tiap metrik, misalnya apa yang dihitung sebagai penjualan bersih, supaya semua tim membaca angka yang sama."],
      ["Uji rekonsiliasi", "Pemeriksaan otomatis bahwa total di dashboard sama dengan total di sistem sumber."],
    ],
    phases: [
      ["1–2 minggu", "Inventaris sumber data, kumpulkan contoh laporan yang dipakai sekarang, dan daftar keputusan yang ingin didukung data."],
      ["1–2 minggu", "Model data, definisi metrik, dan mockup dashboard dengan data contoh."],
      ["3–6 minggu", "Bangun pipeline, muat data historis, dan cocokkan angka dengan laporan lama sampai setiap selisih bisa dijelaskan."],
      ["2 minggu", "Pelatihan membaca dashboard, dokumentasi pipeline, dan pemantauan job terjadwal."],
    ],
    stack: [
      ["Penyimpanan", "PostgreSQL, BigQuery"],
      ["Pipeline", "Python, SQL, job terjadwal, API marketplace"],
      ["Visualisasi", "Looker Studio, dashboard web custom (Next.js + Recharts)"],
      ["Distribusi", "Email, WhatsApp, export CSV/Excel"],
    ],
    fitFor: [
      "Transaksi sudah tercatat digital (POS, marketplace, atau aplikasi kasir) setidaknya beberapa bulan.",
      "Ada keputusan rutin yang ingin didasarkan angka: restok, harga, promo, atau buka cabang.",
      "Tim menghabiskan beberapa jam per minggu hanya untuk menyusun laporan.",
    ],
    notFor: [
      "Transaksi masih dicatat di buku tulis. Digitalkan pencatatannya dulu.",
      "Volume data kecil dan satu laporan Excel sederhana masih cukup.",
      "Belum ada orang yang akan membaca dashboard dan bertindak dari angkanya.",
    ],
    proof: [
      "Dashboard TRACE POS menampilkan penjualan, jumlah transaksi, rata-rata belanja, dan laba kotor berbasis HPP, dibandingkan dengan hari sebelumnya.",
      "Laporan bisa diekspor ke CSV dan Excel; ringkasan hari ini disiapkan sebagai pesan WhatsApp untuk pemilik.",
      "Restok Pintar menghitung perkiraan sisa hari stok dari kecepatan penjualan dan menyarankan jumlah beli.",
      "Penjaga Kasir menandai selisih kas saat tutup shift, per kasir.",
    ],
  },

  "ai-solutions-agents": {
    summary: "Asisten AI yang menjawab dari dokumen resmi, dengan batas tugas tertulis dan jalur serah ke manusia.",
    lead: "Kami membangun asisten AI dan agen untuk pekerjaan teks yang berulang: menjawab pertanyaan pelanggan dari dokumen resmi, membaca dokumen masuk, dan merekap data ke sistem. Setiap agen punya batas tugas tertulis, log yang bisa diaudit, dan jalur serah ke manusia.",
    metaDescription: "Pengembangan AI agent dan asisten berbasis dokumen resmi: integrasi WhatsApp dan sistem internal, set evaluasi akurasi, log percakapan, dan eskalasi ke manusia.",
    estimate: "7–14 minggu",
    problems: [
      ["CS dan admin kewalahan menjawab pertanyaan yang sama", "Harga, stok, jam buka, dan status pesanan ditanyakan berulang lewat chat, dan jawaban antar admin tidak selalu sama."],
      ["Dokumen masuk diketik ulang manual", "Invoice supplier, formulir, atau bukti transfer dibaca satu per satu lalu disalin ke spreadsheet. Salah ketik baru ketahuan saat tutup buku."],
      ["SOP sudah ditulis, tapi tidak dibaca", "Staf baru bertanya ke senior untuk hal yang sebenarnya sudah ada di dokumen yang sulit dicari."],
    ],
    deliverables: [
      ["Ruang lingkup agen tertulis", "Daftar tugas yang boleh dan tidak boleh dikerjakan agen, termasuk kapan harus menyerahkan ke manusia."],
      ["Basis pengetahuan (RAG)", "SOP, katalog, dan FAQ diindeks agar jawaban merujuk ke sumber resmi, bukan karangan model."],
      ["Integrasi kanal & sistem", "Agen terhubung ke WhatsApp Business API, web chat, atau email, serta ke database/API internal untuk mengecek data."],
      ["Set evaluasi", "Kumpulan pertanyaan nyata beserta jawaban yang diharapkan, untuk mengukur akurasi sebelum dan sesudah setiap perubahan."],
      ["Log & tinjauan percakapan", "Setiap jawaban dan aksi agen tercatat, bisa ditinjau, dan bisa dikoreksi."],
      ["Panduan operasional", "Cara memperbarui dokumen sumber, memantau biaya API model, dan menangani eskalasi."],
    ],
    phases: [
      ["1–2 minggu", "Kumpulkan contoh percakapan dan dokumen nyata, ukur volumenya, lalu pilih satu tugas yang paling sering sebagai titik awal."],
      ["1–2 minggu", "Rancang alur agen, sumber data, dan aturan eskalasi; uji prototipe dengan set evaluasi."],
      ["3–6 minggu", "Integrasi ke kanal dan sistem, uji terbatas dengan sebagian pengguna, perbaiki berdasarkan log."],
      ["2–4 minggu", "Pelatihan tim, pemantauan kualitas jawaban, dan penyesuaian dokumen sumber."],
    ],
    stack: [
      ["Model", "Claude API, OpenAI API (dipilih per kasus dan biaya)"],
      ["Orkestrasi", "Python/FastAPI atau TypeScript, tool calling"],
      ["Pengetahuan", "PostgreSQL + pgvector, pipeline dokumen PDF/teks"],
      ["Kanal", "WhatsApp Business API, web chat, email, webhook"],
    ],
    fitFor: [
      "Ada tugas teks berulang dengan volume tinggi dan jawabannya bisa dirujuk ke dokumen.",
      "Dokumen sumber (SOP, katalog, kebijakan) sudah ada atau siap ditulis.",
      "Anda menerima bahwa agen tetap perlu diawasi dan punya jalur eskalasi ke manusia.",
    ],
    notFor: [
      "Keputusan yang butuh pertimbangan hukum, medis, atau keuangan tanpa tinjauan manusia.",
      "Datanya belum tercatat di mana pun. AI tidak bisa menjawab dari data yang tidak ada.",
      "Aturan bisnisnya pasti dan sederhana. Otomasi berbasis aturan lebih murah dan lebih mudah diprediksi.",
    ],
    proof: [
      "TRACE POS sengaja belum memakai model AI: Penjaga Kasir dan Restok Pintar memakai aturan yang bisa diaudit, karena hasilnya harus bisa dipertanggungjawabkan ke pemilik usaha.",
      "Fondasi yang dibutuhkan agen sudah ada: transaksi, stok, dan shift tersimpan terstruktur di PostgreSQL dengan pemisahan data per bisnis (RLS).",
      "Pendekatan yang sama kami bawa ke proyek AI: mulai dari data yang rapi dan aturan yang jelas, baru tambahkan model di bagian yang memang butuh pemahaman bahasa.",
    ],
  },

  "business-process-automation": {
    summary: "Mengakhiri salin-tempel antar aplikasi lewat webhook dan integrasi API yang tercatat dan bisa diulang.",
    lead: "Kami mengotomatiskan pekerjaan admin yang berpindah-pindah aplikasi: menyalin data pesanan, mengirim notifikasi, dan menyusun rekap. Otomasi dibangun dengan webhook dan integrasi API yang tercatat, diulang otomatis saat gagal, dan bisa dimatikan tanpa merusak data.",
    metaDescription: "Otomasi proses bisnis dengan n8n, webhook bertanda tangan HMAC, dan integrasi API: log setiap eksekusi, alert kegagalan, dan prosedur fallback manual.",
    estimate: "5–8 minggu",
    problems: [
      ["Satu pesanan diketik ulang di tiga aplikasi", "Pesanan dari form, marketplace, atau chat disalin manual ke spreadsheet, sistem gudang, dan aplikasi akuntansi."],
      ["Notifikasi bergantung pada ingatan admin", "Konfirmasi pembayaran, pengingat jatuh tempo, dan info pengiriman terlambat dikirim karena admin sedang sibuk."],
      ["Integrasi lama gagal diam-diam", "Sinkronisasi berhenti tanpa ada yang tahu sampai pelanggan komplain, dan tidak ada log untuk melacak di mana datanya hilang."],
    ],
    deliverables: [
      ["Peta proses sebelum & sesudah", "Diagram alur kerja sekarang dan setelah otomasi, termasuk keputusan yang tetap dipegang manusia."],
      ["Workflow otomasi", "Alur di n8n atau layanan custom yang menghubungkan form, database, email, WhatsApp, dan aplikasi yang sudah Anda pakai."],
      ["Webhook bertanda tangan", "Event antar sistem ditandatangani HMAC dan dikirim ulang otomatis saat penerima gagal sementara."],
      ["Log & alert kegagalan", "Setiap eksekusi tercatat; kegagalan dikirim ke admin dengan informasi yang cukup untuk diperbaiki."],
      ["Prosedur fallback manual", "Langkah tertulis saat otomasi dimatikan, supaya operasional tidak berhenti."],
    ],
    phases: [
      ["1 minggu", "Catat langkah demi langkah pekerjaan admin, hitung frekuensi dan waktu tiap langkah, pilih yang paling sering."],
      ["1 minggu", "Tentukan pemicu, sistem yang terhubung, format data, dan perilaku saat gagal."],
      ["2–4 minggu", "Bangun workflow dan jalankan paralel dengan proses manual memakai data nyata sampai hasilnya sama."],
      ["1–2 minggu", "Matikan proses manual secara bertahap; latih admin membaca log dan menangani alert."],
    ],
    stack: [
      ["Orkestrasi", "n8n, layanan Node.js/TypeScript, job terjadwal"],
      ["Integrasi", "REST API, webhook (HMAC), Google Sheets/Drive API"],
      ["Notifikasi", "WhatsApp Business API, email (SMTP)"],
      ["Data", "PostgreSQL, Supabase"],
    ],
    fitFor: [
      "Ada pekerjaan admin yang sama dikerjakan berkali-kali setiap hari dengan aturan yang jelas.",
      "Aplikasi yang dipakai menyediakan API, export, atau webhook.",
      "Ada satu orang yang bertanggung jawab memantau hasil otomasi.",
    ],
    notFor: [
      "Prosesnya masih sering berubah atau penuh pengecualian yang diputuskan per kasus.",
      "Volumenya rendah (beberapa kali seminggu), sehingga biaya membangun lebih besar dari waktu yang dihemat.",
      "Aplikasi sumber tidak menyediakan API atau export sama sekali.",
    ],
    proof: [
      "Webhook order.paid di TRACE POS ditandatangani HMAC-SHA256 beserta timestamp (mencegah replay) dan dikirim ulang dengan jeda saat penerima membalas error 5xx atau 429.",
      "Pesanan dine-in diteruskan ke layar dapur (KDS) secara otomatis; transaksi offline masuk antrean dan dikirim saat online tanpa tercatat dobel.",
      "Import produk massal dari file CSV, dengan laporan baris yang gagal beserta nomor barisnya.",
    ],
  },

  "digital-consulting-systems": {
    summary: "Memetakan proses, data, dan sistem sebelum Anda membeli atau membangun software.",
    lead: "Sebelum membeli atau membangun software, kami membantu memetakan proses, data, dan sistem yang sudah berjalan, lalu menyusun rencana yang realistis. Hasilnya dokumen keputusan yang bisa dieksekusi tim Anda sendiri, vendor lain, atau kami.",
    metaDescription: "Konsultasi sistem bisnis: audit aplikasi dan data, peta proses as-is/to-be, SOP tertulis, rekomendasi build vs buy, dan roadmap bertahap yang bisa dieksekusi.",
    estimate: "4–7 minggu",
    problems: [
      ["Membeli software yang akhirnya tidak dipakai", "Aplikasi berlangganan dibeli karena demonya meyakinkan, lalu ditinggalkan karena tidak cocok dengan cara kerja tim."],
      ["Setiap cabang punya cara kerja sendiri", "SOP tidak tertulis, sehingga proses kasir, stok, dan laporan berbeda di tiap lokasi dan sulit dibandingkan."],
      ["Daftar keinginan panjang, prioritas tidak jelas", "Aplikasi, dashboard, AI, semuanya terasa penting, tapi tidak jelas mana yang paling berdampak dan berapa biayanya."],
    ],
    deliverables: [
      ["Audit sistem & data", "Daftar aplikasi, spreadsheet, dan alur data yang berjalan, lengkap dengan titik masalahnya."],
      ["Peta proses as-is → to-be", "Diagram alur kerja utama sekarang dan usulan perbaikannya, divalidasi bersama pelaksana di lapangan."],
      ["SOP tertulis", "Prosedur langkah demi langkah untuk proses inti, termasuk peran dan hak akses."],
      ["Rekomendasi build vs buy", "Perbandingan aplikasi siap pakai dan pengembangan custom, dengan perkiraan biaya dan risiko."],
      ["Roadmap bertahap", "Urutan inisiatif per kuartal dengan prioritas, ketergantungan, dan kriteria selesai."],
    ],
    phases: [
      ["1–2 minggu", "Wawancara pemilik dan staf, amati proses di lokasi, kumpulkan dokumen dan data yang ada."],
      ["1–2 minggu", "Susun peta proses to-be, kebutuhan sistem, dan opsi solusi beserta perkiraan biayanya."],
      ["1–2 minggu", "Uji coba SOP baru di satu tim atau cabang, lalu revisi berdasarkan temuan lapangan."],
      ["1 minggu", "Presentasi roadmap, dokumen final, dan sesi tanya jawab dengan tim yang akan mengeksekusi."],
    ],
    stack: [
      ["Pemetaan proses", "BPMN, diagram swimlane"],
      ["Dokumentasi", "Notion atau Google Docs, SOP bergambar"],
      ["Analisis data", "SQL, spreadsheet, sampel data transaksi"],
      ["Evaluasi sistem", "Uji coba aplikasi SaaS, review arsitektur & keamanan"],
    ],
    fitFor: [
      "Bisnis sudah berjalan dan tumbuh, tapi proses dan alatnya berkembang tanpa rencana.",
      "Anda akan mengambil keputusan investasi teknologi dan ingin pandangan independen dulu.",
      "Ada beberapa cabang atau tim yang perlu cara kerja seragam.",
    ],
    notFor: [
      "Kebutuhannya sudah sangat jelas dan tinggal dibangun. Langsung ke pengembangan.",
      "Bisnis baru mulai dan prosesnya masih dicari; terlalu dini untuk dibakukan.",
      "Yang dicari laporan tebal untuk formalitas, tanpa rencana untuk mengeksekusinya.",
    ],
    proof: [
      "TRACE POS dimulai dari PRD dan sprint tracker tertulis: fitur, skema database, dan kriteria selesai ditulis sebelum kode.",
      "Hak akses dibagi per peran (pemilik, manajer, kasir, staf), dan perubahan penting tercatat di riwayat aktivitas.",
      "SOP kasir dibakukan di sistem: buka shift dengan modal awal, tutup shift dengan hitung kas, dan selisihnya tercatat.",
    ],
  },

  "saas-product-development": {
    summary: "Produk SaaS multi-tenant dengan paket berlangganan dan onboarding, dari MVP sampai rilis.",
    lead: "Kami membangun produk SaaS dari MVP sampai siap dipakai banyak pelanggan: multi-tenant, paket berlangganan, dan panel admin. Fokusnya pada fondasi yang sulit diubah belakangan, yaitu pemisahan data antar pelanggan, pembatasan fitur per paket, dan alur onboarding.",
    metaDescription: "Pengembangan produk SaaS: arsitektur multi-tenant dengan RLS PostgreSQL, paket berlangganan yang dicek di server, onboarding, panel super admin, dan pipeline rilis.",
    estimate: "10–16 minggu sampai rilis pertama",
    problems: [
      ["Data pelanggan bisa tercampur", "Pemisahan antar tenant hanya dijaga di kode aplikasi. Satu query lupa filter, dan data pelanggan A terlihat oleh pelanggan B."],
      ["Fitur berbayar hanya disembunyikan di tampilan", "Menu premium di-hide di UI, padahal API-nya tetap bisa dipanggil langsung oleh pengguna paket gratis."],
      ["Pengguna baru pergi setelah daftar", "Halaman kosong setelah registrasi membuat calon pelanggan berhenti sebelum sempat mencoba fitur inti."],
    ],
    deliverables: [
      ["Arsitektur multi-tenant", "Skema dengan tenant id di setiap tabel dan Row Level Security di PostgreSQL, diuji dengan test isolasi."],
      ["Sistem paket & entitlement", "Konfigurasi paket terpusat, dicek di server (HTTP 403 untuk fitur di luar paket), lengkap dengan kuota per paket."],
      ["Auth & onboarding", "Pendaftaran, verifikasi email, peran pengguna, dan onboarding dengan data awal dari template."],
      ["Panel super admin", "Melihat tenant, mengubah paket, dan memantau pemakaian tanpa akses langsung ke database."],
      ["API publik & webhook", "Endpoint dengan API key dan event bertanda tangan untuk integrasi di sisi pelanggan."],
      ["Pipeline rilis", "Typecheck, lint, test, dan build di setiap perubahan; deploy preview dan rollback."],
    ],
    phases: [
      ["1–2 minggu", "Tentukan segmen pelanggan pertama, masalah inti, dan batas fitur MVP; tulis PRD singkat."],
      ["2 minggu", "Skema multi-tenant, model paket, alur onboarding, dan prototipe layar utama."],
      ["6–12 minggu", "Pengembangan per sprint, uji dengan pelanggan awal, ukur aktivasi, dan perbaiki onboarding."],
      ["Berkelanjutan", "Rilis publik, pemantauan error, dan opsi retainer untuk iterasi berikutnya."],
    ],
    stack: [
      ["Aplikasi", "Next.js, TypeScript, Tailwind CSS"],
      ["Data & auth", "Supabase (PostgreSQL, Auth, RLS), Zod"],
      ["Infrastruktur", "Vercel, GitHub, migrasi SQL berurutan"],
      ["Kualitas", "Vitest, Playwright, uji RLS dengan SQL"],
    ],
    fitFor: [
      "Masalahnya sudah divalidasi dengan calon pelanggan (wawancara, pre-order, atau pilot).",
      "Model bisnisnya berlangganan dan akan melayani banyak pelanggan dengan data terpisah.",
      "Ada pemilik produk yang bisa memutuskan prioritas fitur setiap sprint.",
    ],
    notFor: [
      "Ide belum diuji ke calon pelanggan. Mulai dari wawancara atau prototipe klik.",
      "Produk hanya dipakai satu perusahaan. Itu aplikasi internal, bukan SaaS; lihat Software & Web Development.",
      "Target rilis dalam hitungan hari dengan semua fitur lengkap.",
    ],
    proof: [
      "TRACE POS adalah SaaS multi-tenant: setiap tabel punya business_id dan dilindungi RLS; pemisahan datanya diuji dengan skrip SQL.",
      "Empat paket (Coba Gratis, UMKM, Berkembang, Bisnis Besar) dicek di server: API membalas 403 PLAN_UPGRADE_REQUIRED, bukan sekadar menyembunyikan menu.",
      "Onboarding memakai template usaha (misalnya kedai kopi) yang mengisi produk contoh, sehingga pemilik bisa langsung mencoba kasir.",
      "Pendaftaran diverifikasi dengan kode 6 digit, dan panel super admin dipakai untuk melihat bisnis dan mengubah paket.",
    ],
  },
};

/** Data halaman /services/[slug]: kategori, detail, posisi, dan tetangga (melingkar) untuk navigasi Previous/Next. */
export function getService(slug: string) {
  const i = SERVICE_CATEGORIES.findIndex((c) => c.slug === slug);
  if (i < 0 || !SERVICE_DETAILS[slug]) return null;
  const n = SERVICE_CATEGORIES.length;
  return {
    category: SERVICE_CATEGORIES[i],
    detail: SERVICE_DETAILS[slug],
    total: n,
    prev: SERVICE_CATEGORIES[(i - 1 + n) % n],
    next: SERVICE_CATEGORIES[(i + 1) % n],
  };
}

export const serviceWaText = (title: string) => `Halo TRACE Labs, saya ingin diskusi tentang layanan ${title}. Kebutuhan saya: `;
