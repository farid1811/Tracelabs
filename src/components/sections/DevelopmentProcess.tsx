import React from "react";
import { CheckCircle2 } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PROCESS_STAGES } from "@/lib/constants";

export function DevelopmentProcess() {
  return (
    <section
      id="process"
      aria-label="Development Process"
      className="py-24 bg-[#060B17] border-y border-white/5 relative"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Execution Methodology"
          title="From Concept to Production in Four Stages"
          subtitle="A battle-tested agile engineering methodology designed to maximize speed, minimize scope creep, and ensure absolute transparency."
        />

        {/* Process Timeline */}
        <div className="mt-16 relative">
          {/* Desktop Connecting Line */}
          <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#60A5FA]/30 to-transparent -translate-y-12 z-0" />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative z-10">
            {PROCESS_STAGES.map((stage) => (
              <div
                key={stage.step}
                className="group relative rounded-2xl bg-[#0C172E] border border-white/10 hover:border-[#60A5FA]/40 p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#2563EB]/10"
              >
                <div>
                  {/* Step Header */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-xl bg-[#101C32] border border-[#60A5FA]/30 flex items-center justify-center text-lg font-bold font-mono text-[#60A5FA] group-hover:scale-110 group-hover:bg-[#2563EB] group-hover:text-white transition-all shadow-md">
                      {stage.step}
                    </div>
                    <span className="text-[11px] font-mono px-2.5 py-0.5 rounded bg-[#101C32] text-[#94A3B8] border border-white/5">
                      {stage.timeline}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-[#F8FAFC] font-[family-name:var(--font-space-grotesk)] mb-2 group-hover:text-white transition-colors">
                    {stage.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed mb-6">
                    {stage.description}
                  </p>
                </div>

                {/* Deliverables List */}
                <div className="pt-4 border-t border-white/5 space-y-2">
                  <p className="text-[11px] font-semibold text-white/70 uppercase tracking-wider">
                    Phase Deliverables
                  </p>
                  <ul className="space-y-1.5 text-xs text-[#94A3B8]">
                    {stage.deliverables.map((item, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#60A5FA] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
