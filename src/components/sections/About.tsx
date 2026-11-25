"use client";

import React, { useEffect, useRef } from "react";
import { Compass, ShieldCheck, Cpu } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const narrativeRef = useRef<HTMLDivElement>(null);
  const pillarsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        headerRef.current,
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: headerRef.current,
            start: "top 85%",
          },
        }
      );

      gsap.fromTo(
        narrativeRef.current,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: "power2.out",
          scrollTrigger: {
            trigger: narrativeRef.current,
            start: "top 80%",
          },
        }
      );

      if (pillarsRef.current) {
        gsap.fromTo(
          pillarsRef.current.children,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.12,
            ease: "power2.out",
            scrollTrigger: {
              trigger: pillarsRef.current,
              start: "top 85%",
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
      id="about"
      aria-label="About TRACE Labs"
      className="py-28 bg-[#060B17] relative border-b border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div ref={headerRef} className="max-w-3xl mb-16">
          <div className="font-mono text-xs text-[#60A5FA] uppercase tracking-widest mb-3 flex items-center gap-2">
            <span>04 // IDENTITY</span>
            <span className="h-px w-8 bg-[#60A5FA]/30" />
            <span>MISSION & DIRECTION</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white font-[family-name:var(--font-space-grotesk)] tracking-tight leading-tight">
            Technology With Purpose. Solutions With Impact.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#94A3B8] leading-relaxed">
            TRACE Labs is a dedicated technical studio founded on engineering discipline, direct collaboration, and a refusal to compromise on software quality.
          </p>
        </div>

        {/* Asymmetric Studio Manifesto */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Direct Manifesto Statement */}
          <div ref={narrativeRef} className="lg:col-span-7 space-y-6">
            <div className="p-8 sm:p-10 rounded-2xl bg-[#0C172E] border border-white/[0.08] space-y-5">
              <h3 className="text-xl sm:text-2xl font-bold text-white font-[family-name:var(--font-space-grotesk)]">
                Who We Are & What We Stand For
              </h3>
              <p className="text-base text-[#94A3B8] leading-relaxed">
                Founded as an agile digital engineering studio, TRACE Labs works directly with founders, growing enterprises, and established operators to solve high-friction technical and operational challenges. We engineer modern software, build data pipelines, and deploy purposeful AI systems.
              </p>
              <p className="text-base text-[#94A3B8] leading-relaxed">
                We make no false claims of being a monolithic global corporation with thousands of employees. We are an elite, specialized technical collective. When you partner with TRACE Labs, you collaborate directly with the lead software architects designing your solution—eliminating bureaucratic layers, misaligned project scopes, and slow communication channels.
              </p>
              <div className="pt-4 border-t border-white/[0.08]">
                <p className="font-mono text-xs text-[#60A5FA]">
                  &gt; Long-term objective: Deliver exceptional client systems today while building proprietary software platforms in predictive analytics and automated developer tooling.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Architectural Commitments */}
          <div ref={pillarsRef} className="lg:col-span-5 space-y-4">
            <div className="p-6 rounded-xl bg-[#0C172E] border border-white/[0.08] flex items-start gap-4">
              <div className="p-2.5 rounded-lg bg-[#080F1F] text-[#60A5FA] border border-white/[0.06] shrink-0 mt-1">
                <Compass className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-bold text-white font-[family-name:var(--font-space-grotesk)]">
                  Architectural Durability
                </h4>
                <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
                  We build digital assets engineered to endure. Database schemas, API routes, and components are constructed for seamless maintenance and future team onboarding.
                </p>
              </div>
            </div>

            <div className="p-6 rounded-xl bg-[#0C172E] border border-white/[0.08] flex items-start gap-4">
              <div className="p-2.5 rounded-lg bg-[#080F1F] text-[#60A5FA] border border-white/[0.06] shrink-0 mt-1">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-bold text-white font-[family-name:var(--font-space-grotesk)]">
                  Transparent Feasibility
                </h4>
                <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
                  We prioritize honest technical assessments over sales pitches. If an off-the-shelf tool solves your problem faster and cheaper, we will advise it.
                </p>
              </div>
            </div>

            <div className="p-6 rounded-xl bg-[#0C172E] border border-white/[0.08] flex items-start gap-4">
              <div className="p-2.5 rounded-lg bg-[#080F1F] text-[#60A5FA] border border-white/[0.06] shrink-0 mt-1">
                <Cpu className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-bold text-white font-[family-name:var(--font-space-grotesk)]">
                  Pragmatic Innovation
                </h4>
                <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
                  We integrate machine learning and automation strictly where they generate concrete operational savings, revenue growth, or user engagement.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
