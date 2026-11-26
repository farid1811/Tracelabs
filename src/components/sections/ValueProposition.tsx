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
      className="py-28 bg-[#FAFAFA] relative border-b border-neutral-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Bold Typographic Statement */}
          <div ref={leftColRef} className="lg:col-span-5 space-y-4">
            <div className="font-mono text-xs text-[#EA580C] font-semibold uppercase tracking-widest flex items-center gap-2">
              <span>03 // PRINCIPLES</span>
              <span className="h-px w-8 bg-orange-300" />
              <span>WHAT MATTERS</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-neutral-900 font-[family-name:var(--font-space-grotesk)] tracking-tight leading-tight">
              Good software shouldn&apos;t feel complicated
            </h2>
            <p className="text-base text-neutral-600 leading-relaxed pt-2">
              We build practical software around how your business actually runs. Straightforward architecture, clear timelines, and zero filler.
            </p>
            <div className="p-4 rounded-xl bg-orange-50 border border-orange-200 font-mono text-xs text-[#C2410C] mt-6">
              &gt; Clean code, honest estimates, steady delivery.
            </div>
          </div>

          {/* Right Column: Editorial Horizontal Rows */}
          <div ref={rowsRef} className="lg:col-span-7 divide-y divide-neutral-200">
            {VALUE_PROPOSITIONS.map((item, idx) => (
              <div
                key={item.title}
                className="value-row py-6 sm:py-8 first:pt-0 last:pb-0 group transition-colors"
              >
                <div className="flex items-start gap-5 sm:gap-8">
                  <span className="font-mono text-sm text-[#EA580C] font-bold shrink-0 mt-1">
                    [0{idx + 1}]
                  </span>
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold text-neutral-900 font-[family-name:var(--font-space-grotesk)] group-hover:text-[#EA580C] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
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
