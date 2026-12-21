import type { Metadata } from "next";
import Link from "next/link";
import {
  Code2,
  BarChart3,
  Bot,
  Workflow,
  Compass,
  Boxes,
  Check,
  ArrowUpRight,
  ArrowRight,
  Info,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { FinalCtaBand } from "@/components/ui/FinalCtaBand";
import { SERVICE_CATEGORIES } from "@/lib/constants";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Explore TRACE Labs service capabilities across software & web development, data analytics & BI, AI solutions, business process automation, digital consulting, and SaaS development.",
  alternates: {
    canonical: "/services",
  },
};

const SERVICE_ICONS = {
  Code2: <Code2 className="w-5 h-5" />,
  BarChart3: <BarChart3 className="w-5 h-5" />,
  Bot: <Bot className="w-5 h-5" />,
  Workflow: <Workflow className="w-5 h-5" />,
  Compass: <Compass className="w-5 h-5" />,
  Boxes: <Boxes className="w-5 h-5" />,
};

export default function ServicesPage() {
  return (
    <main id="main-content" className="flex-1 flex flex-col">
      <PageHeader
        eyebrow="Service Catalog"
        title="Structured Digital Capabilities Built Around Business Needs"
        description="TRACE Labs offers six core service categories spanning software engineering, data intelligence, AI solutions, process automation, digital consulting, and SaaS product development."
      >
        <div className="flex flex-wrap gap-2">
          {SERVICE_CATEGORIES.map((category) => (
            <a
              key={category.id}
              href={`#${category.id}`}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#182B49] text-slate-200 hover:text-[#F4F7FB] border border-white/12 hover:border-[#16B8D4]/60 transition-colors"
            >
              <span className="font-mono text-[#16B8D4]">{category.number}</span>
              <span>{category.shortTitle}</span>
            </a>
          ))}
        </div>
      </PageHeader>

      {/* Honest Scope Notice */}
      <div className="bg-[#F4F7FB] border-b border-[#DCE4EE] py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-start sm:items-center gap-3 text-xs sm:text-sm text-slate-600">
          <Info className="w-4 h-4 text-[#0E7490] shrink-0 mt-0.5 sm:mt-0" />
          <p>
            The catalog below outlines our planned service capabilities and engagement scope. Examples are provided as illustrative scenarios to show how each capability applies in practice.
          </p>
        </div>
      </div>

      {/* Six Service Category Sections */}
      <div>
        {SERVICE_CATEGORIES.map((category, index) => {
          const isAlt = index % 2 === 1;
          return (
            <Reveal as="section"
              key={category.id}
              id={category.id}
              aria-labelledby={`${category.id}-heading`}
              className={`py-16 sm:py-22 border-b border-[#DCE4EE] scroll-mt-20 ${
                isAlt ? "bg-[#F4F7FB]" : "bg-white"
              }`}
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Category Header Row */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#DCE4EE]">
                  <div className="max-w-3xl space-y-3">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#101828] text-[#16B8D4]">
                        {SERVICE_ICONS[category.icon]}
                      </span>
                      <span className="text-xs font-mono font-semibold uppercase tracking-[0.14em] text-[#0E7490]">
                        Category {category.number}
                      </span>
                    </div>

                    <h2
                      id={`${category.id}-heading`}
                      className="text-2xl sm:text-4xl font-bold text-[#101828] font-[family-name:var(--font-heading)] tracking-tight"
                    >
                      <Link href={`/services/${category.slug}`} className="hover:text-[#0E7490] transition-colors">
                        {category.title}
                      </Link>
                    </h2>

                    <p className="text-base text-slate-600 leading-relaxed">
                      {category.overview}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3 shrink-0 self-start lg:self-end">
                    <Link
                      href={`/services/${category.slug}`}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold text-[#101828] bg-white border border-[#DCE4EE] hover:border-[#16B8D4] transition-colors"
                    >
                      <span>Detail Layanan</span>
                      <ArrowRight className="w-4 h-4 text-[#0E7490]" />
                    </Link>
                    <Link
                      href={`/contact?service=${encodeURIComponent(category.title)}`}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold text-[#101828] bg-[#16B8D4] hover:bg-[#0E9EB8] transition-colors"
                    >
                      <span>Discuss Requirements</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>

                {/* Business Value Banner */}
                <div className="mt-8 p-5 rounded-xl bg-[#101828] text-[#F4F7FB] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#16B8D4] block mb-1">
                      How It Helps Your Business
                    </span>
                    <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                      {category.businessBenefit}
                    </p>
                  </div>
                </div>

                {/* Structured Breakdown Grid */}
                <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left: Included Services & Deliverables */}
                  <div className="lg:col-span-7 space-y-6">
                    <div className="rounded-xl bg-white border border-[#DCE4EE] p-6">
                      <h3 className="text-sm font-semibold uppercase tracking-wider text-[#101828] mb-4">
                        Service Scope
                      </h3>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {category.services.map((serviceName) => (
                          <li
                            key={serviceName}
                            className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#F4F7FB] border border-[#DCE4EE] text-sm text-[#101828]"
                          >
                            <Check className="w-4 h-4 text-[#0E7490] shrink-0 mt-0.5" />
                            <span>{serviceName}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl bg-white border border-[#DCE4EE] p-6">
                      <h3 className="text-sm font-semibold uppercase tracking-wider text-[#101828] mb-4">
                        Potential Deliverables
                      </h3>
                      <ul className="space-y-2.5">
                        {category.deliverables.map((deliverable) => (
                          <li
                            key={deliverable}
                            className="flex items-start gap-2.5 text-sm text-slate-700"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-[#16B8D4] shrink-0 mt-2" />
                            <span>{deliverable}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Right: Problems Addressed & Illustrative Use Cases */}
                  <div className="lg:col-span-5 space-y-6">
                    <div className="rounded-xl bg-white border border-[#DCE4EE] p-6">
                      <h3 className="text-sm font-semibold uppercase tracking-wider text-[#101828] mb-4">
                        Problems It Addresses
                      </h3>
                      <ul className="space-y-2.5">
                        {category.problemsAddressed.map((problem) => (
                          <li
                            key={problem}
                            className="flex items-start gap-2.5 text-sm text-slate-600 leading-relaxed"
                          >
                            <span className="font-mono text-xs text-[#0E7490] font-semibold mt-0.5">
                              &rarr;
                            </span>
                            <span>{problem}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl bg-[#182B49] text-[#F4F7FB] border border-white/10 p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#16B8D4]">
                          Illustrative Use Cases
                        </h3>
                      </div>

                      <div className="space-y-4">
                        {category.useCases.map((uc) => (
                          <div
                            key={uc.title}
                            className="p-4 rounded-lg bg-[#101828]/70 border border-white/10 space-y-1.5"
                          >
                            <p className="text-sm font-semibold text-[#F4F7FB]">
                              {uc.title}
                            </p>
                            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                              {uc.scenario}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>

      <FinalCtaBand
        headline="Not sure which service fits best?"
        description="Tell us about your operational challenge and we can help define the right combination of software, data, automation, or AI."
        ctaLabel="Discuss Your Project"
        secondaryLabel="View Integrated Solutions"
        secondaryHref="/solutions"
      />
    </main>
  );
}
