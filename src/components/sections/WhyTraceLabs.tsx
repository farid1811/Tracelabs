import React from "react";
import { WHY_TRACE_LABS } from "@/lib/constants";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

export function WhyTraceLabs() {
  return (
    <section
      id="why-trace-labs"
      aria-label="Why TRACE Labs"
      className="py-20 sm:py-24 bg-[#F4F7FB] border-b border-[#DCE4EE]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Why TRACE Labs"
          title="Engineered for Clarity, Maintainability, and Operational Fit"
          description="We focus on solving real business problems with clean architecture, practical scope, and technology choices that age well."
          theme="light"
          className="mb-14"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-[#DCE4EE] rounded-2xl overflow-hidden border border-[#DCE4EE]">
          {WHY_TRACE_LABS.map((item, i) => (
            <Reveal delay={i * 60}
              key={item.number}
              className="bg-white p-7 sm:p-8 flex flex-col justify-between gap-5 hover:bg-[#FAFCFF] transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-semibold text-[#0E7490]">
                    {item.number}
                  </span>
                  <span className="w-2 h-2 rounded-full bg-[#16B8D4]/70" aria-hidden="true" />
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-[#101828] font-[family-name:var(--font-heading)] leading-snug">
                  {item.title}
                </h3>

                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="pt-4 border-t border-[#DCE4EE] text-[11px] font-mono text-slate-500 uppercase tracking-wider">
                TRACE Labs Standard
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
