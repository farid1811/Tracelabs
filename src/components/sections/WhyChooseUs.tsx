"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { WHY_CHOOSE_US } from "@/lib/constants";

export function WhyChooseUs() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const matrixRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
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

      if (matrixRef.current) {
        const items = matrixRef.current.querySelectorAll(".matrix-cell");
        gsap.fromTo(
          items,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.08,
            ease: "power2.out",
            scrollTrigger: {
              trigger: matrixRef.current,
              start: "top 80%",
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="why-choose-us"
      aria-label="Why Partner With Us"
      className="py-28 bg-[#080F1F] relative border-b border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div ref={headingRef} className="max-w-3xl mb-16">
          <div className="font-mono text-xs text-[#60A5FA] uppercase tracking-widest mb-3 flex items-center gap-2">
            <span>06 // STANDARDS</span>
            <span className="h-px w-8 bg-[#60A5FA]/30" />
            <span>ENGINEERING DIFFERENTIATION</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white font-[family-name:var(--font-space-grotesk)] tracking-tight leading-tight">
            The TRACE Engineering Standard
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#94A3B8] leading-relaxed">
            We operate with the discipline of enterprise engineers and the speed of an agile studio. Here is what separates our delivery from typical agency output.
          </p>
        </div>

        {/* Structured Engineering Matrix */}
        <div
          ref={matrixRef}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-white/[0.08] rounded-xl overflow-hidden border border-white/[0.08]"
        >
          {WHY_CHOOSE_US.map((item) => (
            <div
              key={item.title}
              className="matrix-cell p-8 bg-[#0C172E] hover:bg-[#0F1D38] transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-xs text-[#60A5FA] font-bold">
                    SPEC // {item.number}
                  </span>
                  <div className="w-1.5 h-1.5 rounded-full bg-[#60A5FA]/40" />
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-white font-[family-name:var(--font-space-grotesk)] mb-3">
                  {item.title}
                </h3>

                <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-white/[0.06] flex items-center justify-between text-[11px] font-mono text-[#94A3B8]">
                <span>TRACE CRITERIA</span>
                <span className="text-white">ENFORCED</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
