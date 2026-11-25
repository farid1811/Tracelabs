import React from "react";
import { ShieldCheck, Compass, Lightbulb, Code2 } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function About() {
  return (
    <section
      id="about"
      aria-label="About TRACE Labs"
      className="py-24 bg-[#060B17] border-y border-white/5 relative"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Our Identity & Direction"
          title="Technology With Purpose. Solutions With Impact."
          subtitle="TRACE Labs is a digital solutions studio founded on engineering rigor, transparent collaboration, and a relentless focus on tangible business outcomes."
        />

        <div className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Mission & Narrative Column */}
          <div className="lg:col-span-7 space-y-6 text-[#94A3B8] text-base sm:text-lg leading-relaxed flex flex-col justify-between">
            <div className="space-y-5 bg-[#0C172E]/60 p-7 sm:p-9 rounded-2xl border border-white/10">
              <h3 className="text-xl sm:text-2xl font-bold text-[#F8FAFC] font-[family-name:var(--font-space-grotesk)]">
                Who We Are & What Drives Us
              </h3>
              <p>
                Founded as an agile technology studio, TRACE Labs works directly
                with founders, growing enterprises, and established operators to
                solve high-friction operational challenges. Rather than pushing
                monolithic corporate packages or superficial designs, we
                engineer modern software, streamline data pipelines, and deploy
                purposeful AI systems.
              </p>
              <p>
                We do not claim to be a 500-person global conglomerate. We are a
                specialized, high-velocity engineering collective. That means you
                work directly with the technical architects designing and
                building your system—eliminating bureaucracy, misaligned scopes,
                and unnecessary overhead.
              </p>
              <p className="text-sm sm:text-base text-white/90 font-medium">
                Our vision is twofold: to deliver world-class bespoke client
                solutions today, while continuously developing proprietary
                technology products in predictive analytics, automated
                orchestration, and developer productivity.
              </p>
            </div>

            {/* Quick Fact / Philosophy Banner */}
            <div className="p-6 rounded-2xl bg-gradient-to-r from-[#101C32] to-[#1E3156] border border-[#60A5FA]/20 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-[#2563EB]/20 text-[#60A5FA] shrink-0">
                <Code2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">
                  Craftsmanship & Architecture First
                </h4>
                <p className="text-xs sm:text-sm text-[#94A3B8] mt-0.5">
                  Clean repositories, automated CI/CD, strict TypeScript, and comprehensive handover documentation.
                </p>
              </div>
            </div>
          </div>

          {/* Pillars & Values Column */}
          <div className="lg:col-span-5 grid grid-cols-1 gap-5">
            <div className="p-6 rounded-2xl bg-[#0C172E]/90 border border-white/10 hover:border-[#60A5FA]/30 transition-colors">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 rounded-lg bg-[#101C32] text-[#60A5FA] border border-white/5">
                  <Compass className="w-5 h-5" />
                </div>
                <h4 className="text-base font-bold text-white font-[family-name:var(--font-space-grotesk)]">
                  Long-Term Architectural Vision
                </h4>
              </div>
              <p className="text-sm text-[#94A3B8] leading-relaxed">
                We engineer digital assets designed to last. Every database schema, API route, and user interface is constructed to support iterative growth without technical debt bottlenecks.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#0C172E]/90 border border-white/10 hover:border-[#60A5FA]/30 transition-colors">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 rounded-lg bg-[#101C32] text-[#60A5FA] border border-white/5">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h4 className="text-base font-bold text-white font-[family-name:var(--font-space-grotesk)]">
                  Integrity & Direct Communication
                </h4>
              </div>
              <p className="text-sm text-[#94A3B8] leading-relaxed">
                We value honest technical feasibility assessments over pleasing sales promises. If an off-the-shelf solution solves your challenge faster and cheaper, we will advise it.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#0C172E]/90 border border-white/10 hover:border-[#60A5FA]/30 transition-colors">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 rounded-lg bg-[#101C32] text-[#60A5FA] border border-white/5">
                  <Lightbulb className="w-5 h-5" />
                </div>
                <h4 className="text-base font-bold text-white font-[family-name:var(--font-space-grotesk)]">
                  Applied Innovation
                </h4>
              </div>
              <p className="text-sm text-[#94A3B8] leading-relaxed">
                We integrate machine learning, LLM tooling, and background automation exclusively where they reduce operational overhead, drive revenue, or optimize user retention.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
