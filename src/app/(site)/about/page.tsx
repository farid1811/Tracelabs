import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, Cpu, Layers, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { FinalCtaBand } from "@/components/ui/FinalCtaBand";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ABOUT_BELIEFS, SITE_CONFIG, BUSINESS_PROBLEMS } from "@/lib/constants";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "About",
  description:
    "TRACE Labs is a Digital Solutions Company focused on helping businesses navigate technological challenges through thoughtful engineering and practical digital solutions.",
  alternates: {
    canonical: "/about",
  },
};

export default function AboutPage() {
  return (
    <main id="main-content" className="flex-1 flex flex-col">
      <PageHeader
        eyebrow="About TRACE Labs"
        title="Understand the Problem. Engineer the Solution. Create the Impact."
        description="TRACE Labs is a Digital Solutions Company focused on helping businesses navigate technological challenges through thoughtful engineering and practical digital solutions."
      />

      {/* Who TRACE Labs Is & Philosophy */}
      <Reveal as="section" className="py-16 sm:py-22 bg-white border-b border-[#DCE4EE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 space-y-5">
              <SectionHeading
                eyebrow="Company Identity"
                title="Practical Engineering Grounded in Business Reality"
                theme="light"
              />

              <div className="space-y-4 text-base text-slate-600 leading-relaxed pt-2">
                <p>
                  Many businesses recognize that disconnected spreadsheets, manual workflows, and isolated software tools slow them down—yet struggle to bridge the gap between daily business operations and complex technical implementation.
                </p>
                <p>
                  {SITE_CONFIG.name} exists to bridge that gap. Rather than acting solely as a website vendor or chasing short-lived AI trends, we operate as an integrated digital solutions partner across software engineering, data intelligence, AI solutions, and business process automation.
                </p>
                <p>
                  Every engagement begins with understanding how your business actually works today, identifying where friction and fragmented data cost you time, and designing systems that your team can rely on and grow with.
                </p>
              </div>
            </div>

            {/* Brand Philosophy Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-[#101828] text-[#F4F7FB] p-7 sm:p-9 border border-white/10 space-y-6">
                <span className="text-xs font-mono uppercase tracking-[0.14em] text-[#16B8D4] block">
                  Brand Philosophy
                </span>

                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-[#182B49] border border-white/10">
                    <span className="text-xs font-mono text-[#16B8D4] block">01</span>
                    <h3 className="text-lg font-bold font-[family-name:var(--font-heading)] mt-1">
                      Understand the Problem.
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
                      Examine operational bottlenecks, workflows, and constraints before proposing tools or architecture.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#182B49] border border-white/10">
                    <span className="text-xs font-mono text-[#16B8D4] block">02</span>
                    <h3 className="text-lg font-bold font-[family-name:var(--font-heading)] mt-1">
                      Engineer the Solution.
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
                      Combine software, analytics, automation, and AI with clean, modular engineering discipline.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#182B49] border border-[#16B8D4]/40">
                    <span className="text-xs font-mono text-[#16B8D4] block">03</span>
                    <h3 className="text-lg font-bold font-[family-name:var(--font-heading)] mt-1">
                      Create the Impact.
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
                      Enable teams to work with greater clarity, fewer manual errors, and systems built to scale.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Reveal>

      {/* What TRACE Labs Believes */}
      <Reveal as="section" className="py-16 sm:py-22 bg-[#F4F7FB] border-b border-[#DCE4EE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Core Principles"
            title="What We Believe About Building Technology"
            description="Our engineering and consulting decisions are guided by four practical commitments."
            theme="light"
            className="mb-12"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ABOUT_BELIEFS.map((belief, idx) => (
              <div
                key={belief.title}
                className="surface-card-light rounded-xl p-7 space-y-3"
              >
                <span className="text-xs font-mono font-semibold text-[#0E7490]">
                  0{idx + 1}
                </span>
                <h3 className="text-xl font-bold text-[#101828] font-[family-name:var(--font-heading)]">
                  {belief.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {belief.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      {/* Approach to Technology & Long-Term Direction */}
      <Reveal as="section" className="py-16 sm:py-22 bg-white border-b border-[#DCE4EE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Problems We Aim to Solve */}
            <div className="lg:col-span-6 space-y-6">
              <SectionHeading
                eyebrow="Focus Areas"
                title="The Problems We Aim to Solve"
                theme="light"
              />
              <div className="space-y-4">
                {BUSINESS_PROBLEMS.map((problem) => (
                  <div
                    key={problem.number}
                    className="p-5 rounded-xl bg-[#F4F7FB] border border-[#DCE4EE] space-y-1.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-mono font-semibold text-[#0E7490]">
                        {problem.number}
                      </span>
                      <h3 className="text-base font-bold text-[#101828] font-[family-name:var(--font-heading)]">
                        {problem.title}
                      </h3>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {problem.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Approach & Long-Term Direction */}
            <div className="lg:col-span-6 space-y-6">
              <SectionHeading
                eyebrow="Perspective"
                title="Approach & Long-Term Direction"
                theme="light"
              />

              <div className="space-y-4">
                <div className="p-6 rounded-xl border border-[#DCE4EE] bg-white space-y-2.5">
                  <div className="flex items-center gap-2.5 text-[#0E7490]">
                    <Compass className="w-5 h-5" />
                    <h3 className="text-base font-bold text-[#101828] font-[family-name:var(--font-heading)]">
                      Our Approach to Technology
                    </h3>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    We select proven web frameworks, structured relational databases, transparent BI tooling, workflow engines such as n8n, and focused AI integrations based on reliability and maintainability—never novelty for its own sake.
                  </p>
                </div>

                <div className="p-6 rounded-xl border border-[#DCE4EE] bg-white space-y-2.5">
                  <div className="flex items-center gap-2.5 text-[#0E7490]">
                    <ShieldCheck className="w-5 h-5" />
                    <h3 className="text-base font-bold text-[#101828] font-[family-name:var(--font-heading)]">
                      AI With Human Accountability
                    </h3>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Automation and AI are powerful accelerators when paired with validation, clear boundaries, and human review. We design systems where people remain informed and in control of critical business decisions.
                  </p>
                </div>

                <div className="p-6 rounded-xl border border-[#DCE4EE] bg-white space-y-2.5">
                  <div className="flex items-center gap-2.5 text-[#0E7490]">
                    <Layers className="w-5 h-5" />
                    <h3 className="text-base font-bold text-[#101828] font-[family-name:var(--font-heading)]">
                      Long-Term Direction
                    </h3>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    As TRACE Labs grows, our direction is to build enduring partnerships with businesses seeking thoughtful digital transformation—while developing modular software, analytics, and automation solutions that turn operational complexity into clarity.
                  </p>
                </div>

                <div className="pt-2">
                  <Link
                    href="/services"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#0E7490] hover:text-[#101828] transition-colors"
                  >
                    <Cpu className="w-4 h-4" />
                    <span>Explore our six service categories</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Reveal>

      <FinalCtaBand />
    </main>
  );
}
