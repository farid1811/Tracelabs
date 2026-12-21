import React from "react";
import Link from "next/link";
import {
  Code2,
  BarChart3,
  Bot,
  Workflow,
  Compass,
  Boxes,
  ArrowUpRight,
  ArrowRight,
} from "lucide-react";
import { SERVICE_CATEGORIES } from "@/lib/constants";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

const SERVICE_ICONS = {
  Code2: <Code2 className="w-5 h-5" />,
  BarChart3: <BarChart3 className="w-5 h-5" />,
  Bot: <Bot className="w-5 h-5" />,
  Workflow: <Workflow className="w-5 h-5" />,
  Compass: <Compass className="w-5 h-5" />,
  Boxes: <Boxes className="w-5 h-5" />,
};

export function ServicesOverview() {
  return (
    <section
      id="services"
      aria-label="Service Capabilities"
      className="py-20 sm:py-24 bg-white border-b border-[#DCE4EE]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <SectionHeading
            eyebrow="Service Architecture"
            title="Six Integrated Capability Areas"
            description="Each service category is structured to address a distinct operational or technical requirement—and designed to work cleanly alongside the others."
            theme="light"
          />
          <Link
            href="/services"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-[#101828] bg-[#F4F7FB] hover:bg-[#E6F8FB] border border-[#DCE4EE] hover:border-[#16B8D4]/50 transition-colors shrink-0 self-start lg:self-end"
          >
            <span>View Full Service Catalog</span>
            <ArrowRight className="w-4 h-4 text-[#0E7490]" />
          </Link>
        </div>

        {/* Six Service Category Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICE_CATEGORIES.map((category, i) => (
            <Reveal as="article" delay={i * 60}
              key={category.id}
              className="surface-card-light rounded-xl p-6 sm:p-7 flex flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-lg bg-[#101828] text-[#16B8D4] flex items-center justify-center">
                    {SERVICE_ICONS[category.icon]}
                  </div>
                  <span className="text-xs font-mono font-semibold text-[#0E7490] bg-[#E6F8FB] px-2.5 py-1 rounded-md border border-[#16B8D4]/25">
                    {category.number}
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-[#101828] font-[family-name:var(--font-heading)] leading-snug">
                    {category.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {category.shortDescription}
                  </p>
                </div>

                {/* Business Benefit */}
                <div className="p-3.5 rounded-lg bg-[#F4F7FB] border border-[#DCE4EE]">
                  <p className="text-xs text-[#182B49] leading-relaxed">
                    <span className="font-semibold text-[#101828]">Business value: </span>
                    {category.businessBenefit}
                  </p>
                </div>

                {/* Service Examples */}
                <div className="space-y-2">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
                    Included Capabilities
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {category.services.slice(0, 4).map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#16B8D4] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  {category.services.length > 4 && (
                    <p className="text-[11px] text-slate-500 pt-0.5">
                      +{category.services.length - 4} additional capabilities in catalog
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-[#DCE4EE] flex items-center justify-between">
                <Link
                  href={`/services/${category.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E7490] hover:text-[#101828] transition-colors"
                >
                  <span>Explore {category.shortTitle}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
