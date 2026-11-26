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
      className="py-28 bg-[#FAFAFA] relative border-b border-neutral-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div ref={headingRef} className="max-w-3xl mb-16">
          <div className="font-mono text-xs text-[#EA580C] font-semibold uppercase tracking-widest mb-3 flex items-center gap-2">
            <span>05 // PROCESS</span>
            <span className="h-px w-8 bg-orange-300" />
            <span>HOW A PROJECT RUNS</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-neutral-900 font-[family-name:var(--font-space-grotesk)] tracking-tight leading-tight">
            How we go from idea to launch
          </h2>
          <p className="mt-4 text-base sm:text-lg text-neutral-600 leading-relaxed">
            A clear four-step flow so you always know what we&apos;re working on, what comes next, and when it ships.
          </p>
        </div>

        {/* Timeline Container with Dynamic Connected Line */}
        <div className="relative">
          {/* Desktop Progress Line */}
          <div className="hidden lg:block absolute top-[44px] left-0 right-0 h-0.5 bg-neutral-200 -z-0">
            <div
              ref={progressLineRef}
              className="h-full bg-gradient-to-r from-[#EA580C] via-[#F97316] to-[#FB923C]"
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
                    <div className="w-11 h-11 rounded-lg bg-orange-50 border border-orange-200 flex items-center justify-center font-mono font-bold text-[#EA580C] text-base shadow-xs">
                      {stage.step}
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-600 px-2.5 py-0.5 rounded bg-neutral-100 border border-neutral-200">
                      {stage.timeline}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-neutral-900 font-[family-name:var(--font-space-grotesk)] mb-2">
                    {stage.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed mb-6">
                    {stage.description}
                  </p>
                </div>

                {/* Deliverables */}
                <div className="pt-4 border-t border-neutral-200 space-y-2">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                    What you get
                  </div>
                  <ul className="space-y-1.5 text-xs text-neutral-700">
                    {stage.deliverables.map((item, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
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
