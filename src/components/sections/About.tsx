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
            <span>04 // ABOUT US</span>
            <span className="h-px w-8 bg-[#60A5FA]/30" />
            <span>WHO WE ARE</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white font-[family-name:var(--font-space-grotesk)] tracking-tight leading-tight">
            Technology works best when it solves a real problem.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#94A3B8] leading-relaxed">
            TRACE Labs is a small digital studio focused on useful software, clear data tools, and honest client relationships.
          </p>
        </div>

        {/* Asymmetric Studio Manifesto */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Direct Manifesto Statement */}
          <div ref={narrativeRef} className="lg:col-span-7 space-y-6">
            <div className="p-8 sm:p-10 rounded-2xl bg-[#0C172E] border border-white/[0.08] space-y-5">
              <h3 className="text-xl sm:text-2xl font-bold text-white font-[family-name:var(--font-space-grotesk)]">
                A small studio by choice
              </h3>
              <p className="text-base text-[#94A3B8] leading-relaxed">
                We work directly with founders, small businesses, and growing teams who need dependable software without big-agency overhead. Our work covers custom web apps, data dashboards, practical AI tools, and workflow automation.
              </p>
              <p className="text-base text-[#94A3B8] leading-relaxed">
                We aren&apos;t a giant firm with layers of account managers. When you work with TRACE Labs, you talk directly to the engineers planning and building your product. That keeps feedback fast, scope realistic, and communication simple.
              </p>
              <div className="pt-4 border-t border-white/[0.08]">
                <p className="font-mono text-xs text-[#60A5FA]">
                  &gt; Our goal: build reliable software for clients today while developing our own tools in forecasting and automation.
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
                  Built to last
                </h4>
                <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
                  Clean database structures, readable code, and clear documentation so any developer on your team can pick it up later.
                </p>
              </div>
            </div>

            <div className="p-6 rounded-xl bg-[#0C172E] border border-white/[0.08] flex items-start gap-4">
              <div className="p-2.5 rounded-lg bg-[#080F1F] text-[#60A5FA] border border-white/[0.06] shrink-0 mt-1">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-bold text-white font-[family-name:var(--font-space-grotesk)]">
                  Honest advice first
                </h4>
                <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
                  If an existing off-the-shelf tool solves your problem faster and cheaper than custom software, we&apos;ll tell you upfront.
                </p>
              </div>
            </div>

            <div className="p-6 rounded-xl bg-[#0C172E] border border-white/[0.08] flex items-start gap-4">
              <div className="p-2.5 rounded-lg bg-[#080F1F] text-[#60A5FA] border border-white/[0.06] shrink-0 mt-1">
                <Cpu className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-bold text-white font-[family-name:var(--font-space-grotesk)]">
                  Automation where it helps
                </h4>
                <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
                  We add machine learning and automation only when they save real hours or reduce manual mistakes, never just for show.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
