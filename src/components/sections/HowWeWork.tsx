import React from "react";
import { Check } from "lucide-react";
import { HOW_WE_WORK_STAGES } from "@/lib/constants";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

export function HowWeWork() {
  return (
    <section
      id="how-we-work"
      aria-label="How We Work"
      className="py-20 sm:py-24 bg-[#101828] relative overflow-hidden border-b border-white/10"
    >
      <div className="absolute inset-0 bg-grid-dark opacity-70 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <SectionHeading
          eyebrow="Delivery Process"
          title="A Structured Path From Problem to Operational Impact"
          description="Every engagement follows a clear four-stage progression—keeping scope grounded in business needs, architecture transparent, and delivery predictable."
          theme="dark"
          className="mb-14"
        />

        {/* Four-Stage Process Timeline */}
        <div className="relative">
          {/* Desktop Horizontal Connector */}
          <div
            className="hidden lg:block absolute top-10 left-12 right-12 h-px bg-white/15"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
            {HOW_WE_WORK_STAGES.map((stage, i) => (
              <Reveal delay={i * 60}
                key={stage.step}
                className="surface-card-dark rounded-xl p-6 sm:p-7 flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#101828] border border-[#16B8D4]/50 text-sm font-mono font-bold text-[#16B8D4]">
                      {stage.step}
                    </span>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                      Phase {stage.step}
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-bold text-[#F4F7FB] font-[family-name:var(--font-heading)] leading-snug">
                    {stage.title}
                  </h3>

                  <p className="text-sm text-slate-300 leading-relaxed">
                    {stage.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/10 space-y-2">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                    Key Focus
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-200">
                    {stage.focus.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-[#16B8D4] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
