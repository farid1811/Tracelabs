import React from "react";
import Link from "next/link";
import { Layers, Database, Workflow, ArrowRight } from "lucide-react";
import { BUSINESS_PROBLEMS } from "@/lib/constants";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

const PROBLEM_ICONS = {
  Layers: <Layers className="w-5 h-5" />,
  Database: <Database className="w-5 h-5" />,
  Workflow: <Workflow className="w-5 h-5" />,
};

export function ProblemSection() {
  return (
    <section
      id="problems"
      aria-label="Business Challenges We Solve"
      className="py-20 sm:py-24 bg-[#F4F7FB] border-b border-[#DCE4EE]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <SectionHeading
            eyebrow="Business Reality"
            title="Technology Is Only Valuable When It Solves Real Problems."
            description="Businesses rarely struggle because they lack software tools—they struggle because tools, data, and daily processes do not work together."
            theme="light"
          />
          <Link
            href="/solutions"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0E7490] hover:text-[#101828] transition-colors shrink-0"
          >
            <span>See how we connect systems</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Three Business Challenges */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {BUSINESS_PROBLEMS.map((problem, i) => (
            <Reveal as="article" delay={i * 60}
              key={problem.number}
              className="surface-card-light rounded-xl p-7 flex flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-lg bg-[#E6F8FB] border border-[#16B8D4]/30 text-[#0E7490] flex items-center justify-center">
                    {PROBLEM_ICONS[problem.icon]}
                  </div>
                  <span className="text-xs font-mono font-semibold text-slate-400">
                    {problem.number}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-[#101828] font-[family-name:var(--font-heading)]">
                  {problem.title}
                </h3>

                <p className="text-sm text-slate-600 leading-relaxed">
                  {problem.description}
                </p>
              </div>

              <div className="pt-4 border-t border-[#DCE4EE]">
                <p className="text-xs font-medium text-[#182B49] leading-relaxed">
                  <span className="text-[#0E7490] font-semibold">Operational cost: </span>
                  {problem.impact}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* TRACE Labs Approach Bridge */}
        <div className="mt-10 rounded-xl bg-white border border-[#DCE4EE] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-3xl space-y-1.5">
            <h3 className="text-base sm:text-lg font-bold text-[#101828] font-[family-name:var(--font-heading)]">
              How TRACE Labs approaches these challenges
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Rather than prescribing isolated tools, we first analyze your operational workflow, identify where information breaks down, and engineer an integrated combination of software, analytics, automation, and focused AI.
            </p>
          </div>
          <Link
            href="/solutions"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-[#F4F7FB] bg-[#101828] hover:bg-[#182B49] transition-colors shrink-0 self-start md:self-center"
          >
            <span>Explore Solutions</span>
            <ArrowRight className="w-4 h-4 text-[#16B8D4]" />
          </Link>
        </div>
      </div>
    </section>
  );
}
