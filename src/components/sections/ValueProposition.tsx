"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { VALUE_PROPOSITIONS } from "@/lib/constants";

export function ValueProposition() {
  const sectionRef = useRef<HTMLElement>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const rowsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // Left headline reveal
      gsap.fromTo(
        leftColRef.current,
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: leftColRef.current,
            start: "top 85%",
          },
        }
      );

      // Rows reveal with horizontal line expansions
      if (rowsRef.current) {
        const rows = rowsRef.current.querySelectorAll(".value-row");
        rows.forEach((row, idx) => {
          gsap.fromTo(
            row,
            { opacity: 0, y: 20 },
            {
              opacity: 1,
              y: 0,
              duration: 0.7,
              delay: idx * 0.1,
              ease: "power2.out",
              scrollTrigger: {
                trigger: row,
                start: "top 88%",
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
      id="value-proposition"
      aria-label="Core Principles"
      className="py-28 bg-[#080F1F] relative border-b border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Bold Typographic Statement */}
          <div ref={leftColRef} className="lg:col-span-5 space-y-4">
            <div className="font-mono text-xs text-[#60A5FA] uppercase tracking-widest flex items-center gap-2">
              <span>03 // ETHOS</span>
              <span className="h-px w-8 bg-[#60A5FA]/30" />
              <span>CORE VALUES</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white font-[family-name:var(--font-space-grotesk)] tracking-tight leading-tight">
              Engineering Rigor Over Promotional Hype
            </h2>
            <p className="text-base text-[#94A3B8] leading-relaxed pt-2">
              We bridge the gap between commercial objectives and pragmatic software architecture. No vanity metrics, bloated dependencies, or superficial buzzwords.
            </p>
            <div className="p-4 rounded-xl bg-[#0C172E] border border-white/[0.06] font-mono text-xs text-[#60A5FA] mt-6">
              &gt; Standard: Verified code, measurable ROI, transparent delivery.
            </div>
          </div>

          {/* Right Column: Editorial Horizontal Rows (No uniform box grid!) */}
          <div ref={rowsRef} className="lg:col-span-7 divide-y divide-white/[0.08]">
            {VALUE_PROPOSITIONS.map((item, idx) => (
              <div
                key={item.title}
                className="value-row py-6 sm:py-8 first:pt-0 last:pb-0 group transition-colors"
              >
                <div className="flex items-start gap-5 sm:gap-8">
                  <span className="font-mono text-sm text-[#60A5FA] font-bold shrink-0 mt-1">
                    [0{idx + 1}]
                  </span>
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold text-white font-[family-name:var(--font-space-grotesk)] group-hover:text-[#60A5FA] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-sm sm:text-base text-[#94A3B8] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
