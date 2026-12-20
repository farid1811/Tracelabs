import type { Metadata } from "next";
import Link from "next/link";
import {
  Building2,
  LineChart,
  Repeat,
  Sparkles,
  Network,
  Rocket,
  ArrowUpRight,
  ArrowRight,
  Info,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { FinalCtaBand } from "@/components/ui/FinalCtaBand";
import { SOLUTION_DOMAINS } from "@/lib/constants";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "Solutions",
  description:
    "Business-focused digital solutions combining software engineering, data analytics, workflow automation, and AI assistance to solve real operational challenges.",
  alternates: {
    canonical: "/solutions",
  },
};

const SOLUTION_ICONS = {
  Building2: <Building2 className="w-5 h-5" />,
  LineChart: <LineChart className="w-5 h-5" />,
  Repeat: <Repeat className="w-5 h-5" />,
  Sparkles: <Sparkles className="w-5 h-5" />,
  Network: <Network className="w-5 h-5" />,
  Rocket: <Rocket className="w-5 h-5" />,
};

export default function SolutionsPage() {
  return (
    <main id="main-content" className="flex-1 flex flex-col">
      <PageHeader
        eyebrow="Business Solutions"
        title="Integrated Solutions Organized Around Real Business Needs"
        description="Real operational challenges rarely fit into a single technology silo. Here is how TRACE Labs combines multiple engineering, analytics, AI, and automation capabilities to solve end-to-end business problems."
      >
        <div className="flex flex-wrap gap-2">
          {SOLUTION_DOMAINS.map((solution) => (
            <a
              key={solution.id}
              href={`#${solution.id}`}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#182B49] text-slate-200 hover:text-[#F4F7FB] border border-white/12 hover:border-[#16B8D4]/60 transition-colors"
            >
              <span className="font-mono text-[#16B8D4]">{solution.number}</span>
              <span>{solution.title}</span>
            </a>
          ))}
        </div>
      </PageHeader>

      {/* Honest Illustrative Notice */}
      <div className="bg-[#F4F7FB] border-b border-[#DCE4EE] py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-start sm:items-center gap-3 text-xs sm:text-sm text-slate-600">
          <Info className="w-4 h-4 text-[#0E7490] shrink-0 mt-0.5 sm:mt-0" />
          <p>
            The scenarios below are illustrative use cases demonstrating how TRACE Labs capabilities work together—not completed client engagements.
          </p>
        </div>
      </div>

      {/* Six Solution Domains */}
      <div>
        {SOLUTION_DOMAINS.map((solution, idx) => {
          const isAlt = idx % 2 === 1;
          return (
            <Reveal as="section"
              key={solution.id}
              id={solution.id}
              aria-labelledby={`${solution.id}-heading`}
              className={`py-16 sm:py-22 border-b border-[#DCE4EE] scroll-mt-20 ${
                isAlt ? "bg-[#F4F7FB]" : "bg-white"
              }`}
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                {/* Top Summary */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                  <div className="max-w-3xl space-y-3">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#101828] text-[#16B8D4]">
                        {SOLUTION_ICONS[solution.icon]}
                      </span>
                      <span className="text-xs font-mono font-semibold uppercase tracking-[0.14em] text-[#0E7490]">
                        Solution {solution.number}
                      </span>
                    </div>

                    <h2
                      id={`${solution.id}-heading`}
                      className="text-2xl sm:text-4xl font-bold text-[#101828] font-[family-name:var(--font-heading)] tracking-tight"
                    >
                      {solution.title}
                    </h2>

                    <p className="text-sm sm:text-base font-medium text-[#182B49]">
                      {solution.businessNeed}
                    </p>

                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                      {solution.summary}
                    </p>
                  </div>

                  <Link
                    href={`/contact?service=${encodeURIComponent(
                      "Integrated Multi-Service Solution"
                    )}`}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold text-[#101828] bg-[#16B8D4] hover:bg-[#0E9EB8] transition-colors shrink-0 self-start lg:self-end"
                  >
                    <span>Discuss This Solution</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>

                {/* Combined Capabilities Strip */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono uppercase tracking-wider text-slate-500 mr-1">
                    Combined Capabilities:
                  </span>
                  {solution.involvedCapabilities.map((cap) => (
                    <span
                      key={cap}
                      className="px-3 py-1 rounded-md text-xs font-medium bg-[#E6F8FB] text-[#0E7490] border border-[#16B8D4]/30"
                    >
                      {cap}
                    </span>
                  ))}
                </div>

                {/* Architecture Flow + Illustrative Use Case */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  {/* Multi-Capability Architecture Steps */}
                  <div className="lg:col-span-6 rounded-xl bg-white border border-[#DCE4EE] p-6 sm:p-7 flex flex-col justify-between">
                    <div>
                      <h3 className="text-sm font-semibold uppercase tracking-wider text-[#101828] mb-5">
                        How Capabilities Work Together
                      </h3>

                      <div className="space-y-4">
                        {solution.architectureSteps.map((archStep, stepIdx) => (
                          <div
                            key={archStep.step}
                            className="p-4 rounded-lg bg-[#F4F7FB] border border-[#DCE4EE] flex items-start gap-3.5"
                          >
                            <span className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-[#101828] text-[#16B8D4] text-xs font-mono font-bold shrink-0 mt-0.5">
                              {archStep.step}
                            </span>
                            <div className="space-y-1">
                              <p className="text-sm font-semibold text-[#101828]">
                                {archStep.capability}
                              </p>
                              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                                {archStep.detail}
                              </p>
                            </div>
                            {stepIdx < solution.architectureSteps.length - 1 && (
                              <ArrowRight
                                className="w-4 h-4 text-slate-400 shrink-0 hidden sm:block mt-1.5 ml-auto rotate-90"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Illustrative Use Case */}
                  <div className="lg:col-span-6 rounded-xl bg-[#101828] text-[#F4F7FB] border border-white/10 p-6 sm:p-7 flex flex-col justify-between gap-6">
                    <div className="space-y-5">
                      <div>
                        <span className="inline-block text-[11px] font-mono uppercase tracking-wider text-[#16B8D4] mb-1.5">
                          {solution.illustrativeUseCase.label}
                        </span>
                        <h3 className="text-base sm:text-lg font-bold text-[#F4F7FB] font-[family-name:var(--font-heading)]">
                          Operational Scenario
                        </h3>
                      </div>

                      <div className="p-4 rounded-lg bg-[#182B49] border border-white/10">
                        <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block mb-1">
                          Challenge
                        </span>
                        <p className="text-sm text-slate-200 leading-relaxed">
                          {solution.illustrativeUseCase.problem}
                        </p>
                      </div>

                      <div className="space-y-2.5">
                        <span className="text-[11px] font-mono uppercase tracking-wider text-[#16B8D4] block">
                          Integrated TRACE Labs Approach
                        </span>
                        <ol className="space-y-2">
                          {solution.illustrativeUseCase.approach.map((step, i) => (
                            <li
                              key={step}
                              className="flex items-start gap-2.5 text-sm text-slate-200 leading-relaxed"
                            >
                              <span className="font-mono text-xs text-[#16B8D4] font-semibold mt-0.5 shrink-0">
                                {i + 1}.
                              </span>
                              <span>{step}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/10">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block mb-1">
                        Expected Operational Outcome
                      </span>
                      <p className="text-sm text-[#16B8D4] font-medium leading-relaxed">
                        {solution.illustrativeUseCase.outcome}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>

      <FinalCtaBand
        headline="Have a complex operational challenge?"
        description="Share how your current tools and workflows are set up. We will help map a practical, phased solution."
        ctaLabel="Start a Conversation"
        secondaryLabel="Browse Individual Services"
        secondaryHref="/services"
      />
    </main>
  );
}
