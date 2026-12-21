import React from "react";
import Link from "next/link";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { SERVICE_CATEGORIES, SITE_CONFIG } from "@/lib/constants";
import { EcosystemDiagram } from "@/components/visuals/EcosystemDiagram";

export function Hero() {
  return (
    <section
      id="hero"
      aria-label="TRACE Labs Introduction"
      className="bg-[#101828] relative overflow-hidden border-b border-white/10"
    >
      <div className="absolute inset-0 bg-grid-dark opacity-75 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 pt-14 pb-16 sm:pt-20 sm:pb-20 lg:pt-24 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column: Brand Positioning & CTAs */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2.5 text-xs font-mono font-semibold uppercase tracking-[0.14em] text-[#16B8D4]">
              <span className="h-px w-6 bg-[#16B8D4]" aria-hidden="true" />
              <span>DIGITAL SOLUTIONS &amp; TECHNOLOGY</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-[#F4F7FB] font-[family-name:var(--font-heading)] leading-[1.08]">
              Turning Business Challenges Into{" "}
              <span className="text-[#16B8D4]">Digital Solutions.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
              {SITE_CONFIG.shortPositioning}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg text-sm font-semibold text-[#101828] bg-[#16B8D4] hover:bg-[#0E9EB8] transition-colors shadow-sm"
              >
                <span>Discuss Your Project</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>

              <Link
                href="/services"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg text-sm font-semibold text-[#F4F7FB] bg-[#182B49] hover:bg-[#1E365C] border border-white/15 hover:border-[#16B8D4]/50 transition-colors"
              >
                <span>Explore Our Services</span>
                <ArrowRight className="w-4 h-4 text-[#16B8D4]" />
              </Link>
            </div>

            {/* Brand Philosophy Line */}
            <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono text-slate-400">
              <span>Understand the Problem.</span>
              <span className="text-[#16B8D4]" aria-hidden="true">
                /
              </span>
              <span>Engineer the Solution.</span>
              <span className="text-[#16B8D4]" aria-hidden="true">
                /
              </span>
              <span>Create the Impact.</span>
            </div>
          </div>

          {/* Right Column: Restrained Connected Systems Visual */}
          <div className="lg:col-span-5">
            <EcosystemDiagram />
          </div>
        </div>

        {/* Bottom Six-Pillar Capability Strip */}
        <div className="mt-14 pt-8 border-t border-white/10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {SERVICE_CATEGORIES.map((category) => (
            <Link
              key={category.id}
              href={`/services/${category.slug}`}
              className="group flex flex-col gap-1 p-3 rounded-lg bg-[#182B49]/50 hover:bg-[#182B49] border border-white/8 hover:border-[#16B8D4]/45 transition-colors"
            >
              <span className="text-[11px] font-mono font-semibold text-[#16B8D4]">
                {category.number}
              </span>
              <span className="text-xs font-medium text-slate-200 group-hover:text-[#F4F7FB] leading-snug">
                {category.shortTitle}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
