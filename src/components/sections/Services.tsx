"use client";

import React from "react";
import Link from "next/link";
import { Code, BarChart3, Sparkles, Workflow, CheckCircle2, ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SERVICES } from "@/lib/constants";

export function Services() {
  const getIcon = (name: string) => {
    switch (name) {
      case "Code":
        return <Code className="w-6 h-6 text-[#60A5FA]" />;
      case "BarChart3":
        return <BarChart3 className="w-6 h-6 text-[#60A5FA]" />;
      case "Sparkles":
        return <Sparkles className="w-6 h-6 text-[#60A5FA]" />;
      case "Workflow":
        return <Workflow className="w-6 h-6 text-[#60A5FA]" />;
      default:
        return <Code className="w-6 h-6 text-[#60A5FA]" />;
    }
  };

  const selectServiceAndScroll = (serviceTitle: string) => {
    // Find the select element on contact form if mounted and trigger change
    const selectEl = document.getElementById("service-select") as HTMLSelectElement | null;
    if (selectEl) {
      selectEl.value = serviceTitle;
      selectEl.dispatchEvent(new Event("change", { bubbles: true }));
    }
  };

  return (
    <section
      id="services"
      aria-label="Services Section"
      className="py-24 bg-[#080F1F] relative overflow-hidden"
    >
      {/* Background accents */}
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-[#2563EB]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#60A5FA]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <SectionHeading
          badge="Specialized Capabilities"
          title="Digital Solutions Tailored to Business Demands"
          subtitle="From robust custom web engineering to intelligent data systems and autonomous workflows, we deliver software built to scale."
        />

        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-8">
          {SERVICES.map((service) => (
            <div
              key={service.id}
              className="group relative rounded-2xl bg-[#0C172E]/90 border border-white/10 hover:border-[#60A5FA]/40 p-7 sm:p-8 transition-all duration-300 hover:shadow-2xl hover:shadow-[#2563EB]/15 flex flex-col justify-between"
            >
              <div>
                {/* Header: Icon & Badge */}
                <div className="flex items-center justify-between mb-6">
                  <div className="w-13 h-13 rounded-xl bg-[#101C32] border border-[#60A5FA]/20 flex items-center justify-center group-hover:scale-105 group-hover:border-[#60A5FA] transition-all">
                    {getIcon(service.icon)}
                  </div>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#101C32] text-[#60A5FA] border border-[#60A5FA]/20">
                    {service.badge}
                  </span>
                </div>

                {/* Title & Description */}
                <h3 className="text-xl sm:text-2xl font-bold text-[#F8FAFC] font-[family-name:var(--font-space-grotesk)] mb-3 group-hover:text-white transition-colors">
                  {service.title}
                </h3>
                <p className="text-sm sm:text-base text-[#94A3B8] leading-relaxed mb-6">
                  {service.description}
                </p>

                {/* Capabilities list */}
                <div className="space-y-2.5 pt-4 border-t border-white/5">
                  <p className="text-xs uppercase tracking-wider font-semibold text-white/70 mb-2">
                    Core Competencies
                  </p>
                  {service.capabilities.map((cap) => (
                    <div key={cap} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#94A3B8]">
                      <CheckCircle2 className="w-4 h-4 text-[#60A5FA] shrink-0 mt-0.5" />
                      <span>{cap}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom CTA */}
              <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-between">
                <Link
                  href="#contact"
                  onClick={() => selectServiceAndScroll(service.title)}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#60A5FA] group-hover:text-white transition-colors focus:ring-2 focus:ring-[#60A5FA] rounded-md"
                >
                  <span>Inquire About This Service</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                <span className="text-xs text-[#94A3B8] font-mono">TRACE-{service.id.toUpperCase()}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
