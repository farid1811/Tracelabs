import React from "react";
import { Target, Layers, Cpu, Users } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { VALUE_PROPOSITIONS } from "@/lib/constants";

export function ValueProposition() {
  const getIcon = (name: string) => {
    switch (name) {
      case "Target":
        return <Target className="w-6 h-6 text-[#60A5FA]" />;
      case "Layers":
        return <Layers className="w-6 h-6 text-[#60A5FA]" />;
      case "Cpu":
        return <Cpu className="w-6 h-6 text-[#60A5FA]" />;
      case "Users":
        return <Users className="w-6 h-6 text-[#60A5FA]" />;
      default:
        return <Target className="w-6 h-6 text-[#60A5FA]" />;
    }
  };

  return (
    <section
      id="value-proposition"
      aria-label="Value Proposition"
      className="py-20 bg-[#080F1F] border-t border-white/5 relative"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Guiding Principles"
          title="Engineered for Measurable Impact"
          subtitle="We bridge the gap between high-level business goals and pragmatic software architecture. No vanity metrics or bloated layers—just robust execution."
        />

        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {VALUE_PROPOSITIONS.map((item, idx) => (
            <div
              key={item.title}
              className="group relative p-6 sm:p-7 rounded-2xl bg-[#0C172E]/70 border border-white/10 hover:border-[#60A5FA]/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#2563EB]/10 flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#101C32] border border-[#60A5FA]/20 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:border-[#60A5FA] transition-all">
                  {getIcon(item.icon)}
                </div>

                <div className="text-xs font-mono text-[#60A5FA] font-medium mb-1">
                  0{idx + 1}
                </div>

                <h3 className="text-lg font-bold text-[#F8FAFC] font-[family-name:var(--font-space-grotesk)] mb-3 group-hover:text-white transition-colors">
                  {item.title}
                </h3>

                <p className="text-sm text-[#94A3B8] leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-white/5 flex items-center text-xs font-medium text-[#60A5FA] opacity-0 group-hover:opacity-100 transition-opacity">
                <span>Core Value Standard</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
