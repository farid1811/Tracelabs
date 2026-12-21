import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Minus } from "lucide-react";
import type { ReactNode } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { SERVICE_CATEGORIES } from "@/lib/constants";
import { contactHref, contactVia } from "@/lib/contact";
import { PHASES, getService, serviceWaText } from "@/lib/service-details";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return SERVICE_CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = getService((await params).slug);
  if (!s) return {};
  const url = `/services/${s.category.slug}`;
  return {
    title: s.category.title,
    description: s.detail.metaDescription,
    alternates: { canonical: url },
    openGraph: { title: s.category.title, description: s.detail.metaDescription, url },
  };
}

const SECTIONS = [
  ["masalah", "Masalah nyata yang kami bereskan"],
  ["deliverables", "Apa yang benar-benar dibangun"],
  ["alur-kerja", "Alur kerja & estimasi durasi"],
  ["tech-stack", "Tech stack & standar teknis"],
  ["kecocokan", "Cocok untuk / belum cocok untuk"],
  ["bukti", "Bukti kerja nyata: TRACE POS"],
] as const;

const HEADING = "font-[family-name:var(--font-heading)] tracking-tight text-[#0F172A]";

function Section({ index, children }: { index: number; children: ReactNode }) {
  const [id, title] = SECTIONS[index];
  return (
    <Reveal as="section" id={id} className="scroll-mt-24 border-t border-slate-200 pt-8">
      <h2 className={`flex items-baseline gap-4 text-xl font-bold sm:text-2xl ${HEADING}`}>
        <span className="font-mono text-sm font-semibold tabular-nums text-[#0E7490]">{String(index + 1).padStart(2, "0")}</span>
        {title}
      </h2>
      <div className="mt-6">{children}</div>
    </Reveal>
  );
}

export default async function ServiceDetailPage({ params }: Props) {
  const s = getService((await params).slug);
  if (!s) notFound();
  const { category, detail, total, prev, next } = s;
  const wa = contactHref(serviceWaText(category.title));

  return (
    <main id="main-content" className="flex-1 bg-white text-[#0F172A]">
      <header className="border-b border-slate-200 bg-[#F8FAFC]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
              <li>
                <Link href="/services" className="hover:text-[#0E7490] hover:underline">Services</Link>
              </li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="font-medium text-[#0F172A]">{category.title}</li>
            </ol>
          </nav>
          <p className="mt-8 font-mono text-sm font-semibold tabular-nums text-[#0E7490]">
            {category.number} / {String(total).padStart(2, "0")}
          </p>
          <h1 className={`mt-3 max-w-4xl text-3xl font-bold leading-tight sm:text-5xl ${HEADING}`}>{category.title}</h1>
          <p className="mt-5 max-w-3xl text-base leading-relaxed text-slate-600 sm:text-lg">{detail.lead}</p>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:py-16">
        <aside className="lg:col-span-4">
          <div className="space-y-6 rounded-xl border border-slate-200 p-6 lg:sticky lg:top-24">
            <dl className="space-y-4 text-sm">
              <div>
                <dt className="font-mono text-xs uppercase tracking-wider text-slate-500">Estimasi tipikal</dt>
                <dd className="mt-1 font-semibold tabular-nums">{detail.estimate}</dd>
                <dd className="mt-1 text-xs text-slate-500">Angka pasti ditetapkan setelah tahap Discovery.</dd>
              </div>
              <div>
                <dt className="font-mono text-xs uppercase tracking-wider text-slate-500">Teknologi utama</dt>
                <dd className="mt-1 text-slate-700">{detail.stack.slice(0, 2).map(([, v]) => v).join(", ")}</dd>
              </div>
            </dl>
            <nav aria-label="Isi halaman" className="hidden border-t border-slate-200 pt-5 lg:block">
              <ol className="space-y-2 text-sm">
                {SECTIONS.map(([id, title], i) => (
                  <li key={id}>
                    <a href={`#${id}`} className="flex gap-3 text-slate-600 hover:text-[#0E7490]">
                      <span className="font-mono tabular-nums text-slate-400">{String(i + 1).padStart(2, "0")}</span>
                      {title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
            <div className="space-y-2 border-t border-slate-200 pt-5">
              <a href={wa} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#0E7490] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#0F172A]">
                Diskusi via {contactVia()} <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
              <Link href="/contact" className="flex min-h-11 items-center justify-center rounded-lg border border-slate-200 px-4 text-sm font-semibold transition-colors hover:border-[#0891B2] hover:text-[#0E7490]">
                Kirim brief lewat formulir
              </Link>
            </div>
          </div>
        </aside>

        <div className="min-w-0 space-y-14 lg:col-span-8">
          <Section index={0}>
            <ol className="space-y-6">
              {detail.problems.map(([title, text], i) => (
                <li key={title} className="grid gap-1 sm:grid-cols-[3rem_1fr]">
                  <span className="font-mono text-sm tabular-nums text-slate-400">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="font-semibold">{title}</h3>
                    <p className="mt-1 leading-relaxed text-slate-600">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Section>

          <Section index={1}>
            <dl className="divide-y divide-slate-200 border-y border-slate-200">
              {detail.deliverables.map(([title, text]) => (
                <div key={title} className="grid gap-1 py-4 sm:grid-cols-[14rem_1fr] sm:gap-6">
                  <dt className="font-semibold">{title}</dt>
                  <dd className="leading-relaxed text-slate-600">{text}</dd>
                </div>
              ))}
            </dl>
          </Section>

          <Section index={2}>
            <ol className="grid divide-y divide-slate-200 rounded-xl border border-slate-200 md:grid-cols-4 md:divide-x md:divide-y-0">
              {detail.phases.map(([duration, text], i) => (
                <li key={PHASES[i]} className="p-5">
                  <p className="font-mono text-xs tabular-nums text-[#0E7490]">{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="mt-2 font-semibold leading-snug">{PHASES[i]}</h3>
                  <p className="mt-1 font-mono text-sm font-semibold tabular-nums">{duration}</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{text}</p>
                </li>
              ))}
            </ol>
            <p className="mt-3 text-xs text-slate-500">Durasi adalah rentang tipikal untuk satu fase proyek; scope besar dipecah menjadi beberapa rilis.</p>
          </Section>

          <Section index={3}>
            <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {detail.stack.map(([group, items]) => (
                <div key={group} className="border-l-2 border-[#0891B2] pl-4">
                  <dt className="font-mono text-xs uppercase tracking-wider text-slate-500">{group}</dt>
                  <dd className="mt-1 text-slate-800">{items}</dd>
                </div>
              ))}
            </dl>
          </Section>

          <Section index={4}>
            <div className="grid gap-6 md:grid-cols-2">
              {([["Cocok untuk", detail.fitFor, Check, "text-[#0E7490]"], ["Belum cocok untuk", detail.notFor, Minus, "text-slate-400"]] as const).map(([label, items, Icon, color]) => (
                <div key={label} className="rounded-xl border border-slate-200 p-5">
                  <h3 className="font-semibold">{label}</h3>
                  <ul className="mt-4 space-y-3">
                    {items.map((t) => (
                      <li key={t} className="flex gap-3 text-sm leading-relaxed text-slate-700">
                        <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${color}`} aria-hidden />
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Section>

          <Section index={5}>
            <p className="leading-relaxed text-slate-600">
              TRACE POS adalah aplikasi kasir & backoffice untuk UMKM F&B dan retail yang kami bangun dan operasikan sendiri. Yang relevan untuk layanan ini:
            </p>
            <ul className="mt-5 space-y-3">
              {detail.proof.map((t) => (
                <li key={t} className="flex gap-3 leading-relaxed text-slate-700">
                  <span className="mt-2.5 h-px w-4 shrink-0 bg-[#0891B2]" aria-hidden />
                  {t}
                </li>
              ))}
            </ul>
            <Link href="/kasir" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E7490] hover:underline">
              Lihat TRACE POS <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
          </Section>

          <section aria-labelledby="cta-heading" className="rounded-xl bg-[#0F172A] p-6 text-white sm:p-8">
            <h2 id="cta-heading" className="font-[family-name:var(--font-heading)] text-xl font-bold tracking-tight sm:text-2xl">
              Ceritakan masalahnya, kami bantu cek kelayakannya
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
              Sesi diskusi awal tanpa biaya: kami dengarkan alur kerja Anda dan jujur menyampaikan bila layanan ini belum diperlukan.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#0891B2] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#0E7490]">
                Diskusi via {contactVia()} <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
              <Link href="/kasir" className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/25 px-5 text-sm font-semibold transition-colors hover:border-white">
                Lihat produk nyata: TRACE POS
              </Link>
            </div>
          </section>
        </div>
      </div>

      <nav aria-label="Layanan lain" className="border-t border-slate-200 bg-[#F8FAFC]">
        <div className="mx-auto grid max-w-7xl sm:grid-cols-2">
          {([[prev, "Previous Capability", ArrowLeft], [next, "Next Capability", ArrowRight]] as const).map(([c, label, Icon], i) => (
            <Link
              key={label}
              href={`/services/${c.slug}`}
              rel={i ? "next" : "prev"}
              className={`group flex flex-col gap-1 px-4 py-8 transition-colors hover:bg-white sm:px-6 lg:px-8 ${i ? "border-t border-slate-200 sm:items-end sm:border-l sm:border-t-0 sm:text-right" : ""}`}
            >
              <span className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-slate-500">
                {!i && <Icon className="h-3.5 w-3.5" aria-hidden />}
                {label}
                {i ? <Icon className="h-3.5 w-3.5" aria-hidden /> : null}
              </span>
              <span className="font-semibold group-hover:text-[#0E7490]">
                <span className="font-mono tabular-nums text-slate-400">{c.number}</span> {c.title}
              </span>
            </Link>
          ))}
        </div>
      </nav>
    </main>
  );
}
