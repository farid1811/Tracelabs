"use client";

import React, { useEffect, useRef } from "react";
import { Check } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROCESS_STAGES } from "@/lib/constants";

export function DevelopmentProcess() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const stagesRef = useRef<HTMLDivElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // Heading reveal
      gsap.fromTo(
        headingRef.current,
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: headingRef.current,
            start: "top 85%",
          },
        }
      );

      // Connected progress line expansion on scroll
      if (progressLineRef.current && stagesRef.current) {
        gsap.fromTo(
          progressLineRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            transformOrigin: "left center",
            scrollTrigger: {
              trigger: stagesRef.current,
              start: "top 75%",
              end: "bottom 60%",
              scrub: 1,
            },
          }
        );
      }

      // Sequential stage reveals
      if (stagesRef.current) {
        const stageCards = stagesRef.current.querySelectorAll(".stage-card");
        stageCards.forEach((card, idx) => {
          gsap.fromTo(
            card,
            { y: 30, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.7,
              delay: idx * 0.12,
              ease: "power2.out",
              scrollTrigger: {
                trigger: card,
                start: "top 85%",
              },
            }
          );
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="process"
      aria-label="Development Process"
      className="py-28 bg-[#080F1F] relative border-b border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div ref={headingRef} className="max-w-3xl mb-16">
          <div className="font-mono text-xs text-[#60A5FA] uppercase tracking-widest mb-3 flex items-center gap-2">
            <span>05 // METHODOLOGY</span>
            <span className="h-px w-8 bg-[#60A5FA]/30" />
            <span>AGILE SPRINT LIFECYCLE</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white font-[family-name:var(--font-space-grotesk)] tracking-tight leading-tight">
            From Blueprint to Production in Four Stages
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#94A3B8] leading-relaxed">
            Our disciplined delivery methodology guarantees complete visibility, eliminating scope creep and ensuring architectural excellence at every milestone.
          </p>
        </div>

        {/* Timeline Container with Dynamic Connected Line */}
        <div className="relative">
          {/* Desktop Progress Line */}
          <div className="hidden lg:block absolute top-[44px] left-0 right-0 h-0.5 bg-white/[0.08] -z-0">
            <div
              ref={progressLineRef}
              className="h-full bg-gradient-to-r from-[#2563EB] via-[#60A5FA] to-[#93C5FD]"
            />
          </div>

          <div
            ref={stagesRef}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 relative z-10"
          >
            {PROCESS_STAGES.map((stage) => (
              <div
                key={stage.step}
                className="stage-card studio-surface rounded-xl p-6 sm:p-7 flex flex-col justify-between"
              >
                <div>
                  {/* Step Header */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-11 h-11 rounded-lg bg-[#080F1F] border border-white/10 flex items-center justify-center font-mono font-bold text-[#60A5FA] text-base shadow-sm">
                      {stage.step}
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8] px-2 py-0.5 rounded bg-[#080F1F] border border-white/[0.06]">
                      {stage.timeline}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-white font-[family-name:var(--font-space-grotesk)] mb-2">
                    {stage.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed mb-6">
                    {stage.description}
                  </p>
                </div>

                {/* Deliverables */}
                <div className="pt-4 border-t border-white/[0.08] space-y-2">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-white/70">
                    Phase Deliverables
                  </div>
                  <ul className="space-y-1.5 text-xs text-[#94A3B8]">
                    {stage.deliverables.map((item, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-[#60A5FA] shrink-0" />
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
