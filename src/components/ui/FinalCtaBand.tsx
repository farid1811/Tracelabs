import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface FinalCtaBandProps {
  headline?: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
}

export function FinalCtaBand({
  headline = "Let's Build a Smarter Way Forward.",
  description = "Have a business challenge or technology idea? Let's explore the right solution together.",
  ctaLabel = "Start a Conversation",
  ctaHref = "/contact",
  secondaryLabel = "Explore Our Services",
  secondaryHref = "/services",
}: FinalCtaBandProps) {
  return (
    <section
      aria-label="Call to Action"
      className="py-20 sm:py-24 bg-[#101828] relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-grid-dark opacity-70 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="rounded-2xl bg-[#182B49] border border-white/12 p-8 sm:p-12 lg:p-14 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-[0.14em] text-[#16B8D4]">
              <span className="h-px w-6 bg-[#16B8D4]" aria-hidden="true" />
              <span>Next Step</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F7FB] font-[family-name:var(--font-heading)] leading-[1.15]">
              {headline}
            </h2>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
              {description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 shrink-0">
            <Link
              href={ctaHref}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg text-sm font-semibold text-[#101828] bg-[#16B8D4] hover:bg-[#0E9EB8] transition-colors"
            >
              <span>{ctaLabel}</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
            <Link
              href={secondaryHref}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg text-sm font-semibold text-[#F4F7FB] bg-[#101828]/70 hover:bg-[#101828] border border-white/15 hover:border-[#16B8D4]/50 transition-colors"
            >
              <span>{secondaryLabel}</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
