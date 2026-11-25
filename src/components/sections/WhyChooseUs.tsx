import React from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { WHY_CHOOSE_US } from "@/lib/constants";

export function WhyChooseUs() {
  return (
    <section
      id="why-choose-us"
      aria-label="Why Choose TRACE Labs"
      className="py-24 bg-[#080F1F] relative"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="The TRACE Standard"
          title="Why Startups & Businesses Partner With Us"
          subtitle="We strip away bureaucratic agency bloat and deliver focused, disciplined technical execution tailored to solve real operational bottlenecks."
        />

        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {WHY_CHOOSE_US.map((item) => (
            <div
              key={item.title}
              className="group relative p-7 rounded-2xl bg-[#0C172E]/80 border border-white/10 hover:border-[#60A5FA]/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#2563EB]/10 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-2xl font-black font-mono text-[#60A5FA]/30 group-hover:text-[#60A5FA] transition-colors">
                    {item.number}
                  </span>
                  <div className="w-2 h-2 rounded-full bg-[#60A5FA]/40 group-hover:bg-[#60A5FA] group-hover:scale-125 transition-all" />
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-[#F8FAFC] font-[family-name:var(--font-space-grotesk)] mb-3 group-hover:text-white transition-colors">
                  {item.title}
                </h3>

                <p className="text-sm text-[#94A3B8] leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-xs text-[#94A3B8]">
                <span>Guaranteed Standard</span>
                <span className="font-mono text-[#60A5FA]">TRACE-{item.number}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
