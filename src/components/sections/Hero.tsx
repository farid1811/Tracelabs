"use client";

import React, { useEffect, useRef } from "react";
import { ArrowUpRight, ArrowDown, Terminal, Cpu, Database, Network } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { SITE_CONFIG } from "@/lib/constants";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

export function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const eyebrowRef = useRef<HTMLDivElement>(null);
  const headlineLine1Ref = useRef<HTMLSpanElement>(null);
  const headlineLine2Ref = useRef<HTMLSpanElement>(null);
  const headlineLine3Ref = useRef<HTMLSpanElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const specBandRef = useRef<HTMLDivElement>(null);
  const blueprintRef = useRef<HTMLDivElement>(null);
  const backgroundRef = useRef<HTMLDivElement>(null);

  const { scrollTo } = useSmoothScroll();

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        // Instant visual reveal without transforms
        gsap.set(
          [
            backgroundRef.current,
            eyebrowRef.current,
            headlineLine1Ref.current,
            headlineLine2Ref.current,
            headlineLine3Ref.current,
            descRef.current,
            ctaRef.current,
            specBandRef.current,
            blueprintRef.current,
          ],
          { opacity: 1, y: 0, clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)" }
        );
        return;
      }

      // 1. Signature Hero Master Timeline
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      // Step A: Background ambient reveal
      tl.fromTo(
        backgroundRef.current,
        { opacity: 0, scale: 0.96 },
        { opacity: 1, scale: 1, duration: 1.2, ease: "power2.out" }
      )
        // Step B: Eyebrow masked entrance
        .fromTo(
          eyebrowRef.current,
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7 },
          "-=0.8"
        )
        // Step C: Headline line-by-line masked clip reveal
        .fromTo(
          [headlineLine1Ref.current, headlineLine2Ref.current, headlineLine3Ref.current],
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.12,
            ease: "power4.out",
          },
          "-=0.4"
        )
        // Step D: Description text fade & subtle lift
        .fromTo(
          descRef.current,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7 },
          "-=0.5"
        )
        // Step E: CTAs stagger
        .fromTo(
          ctaRef.current ? ctaRef.current.children : [],
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, stagger: 0.1 },
          "-=0.4"
        )
        // Step F: Blueprint tech card reveal
        .fromTo(
          blueprintRef.current,
          { y: 32, opacity: 0, scale: 0.98 },
          { y: 0, opacity: 1, scale: 1, duration: 0.9, ease: "power3.out" },
          "-=0.6"
        )
        // Step G: Bottom technical spec band reveal
        .fromTo(
          specBandRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.8 },
          "-=0.3"
        );

      // Subtle parallax on the blueprint card as user scrolls
      if (blueprintRef.current && heroRef.current) {
        gsap.to(blueprintRef.current, {
          y: -40,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 1.2,
          },
        });
      }
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const handleScrollClick = (href: string) => {
    scrollTo(href, { offset: -70, duration: 1.2 });
  };

  return (
    <section
      ref={heroRef}
      id="hero"
      aria-label="Hero Section"
      className="relative min-h-[95vh] flex flex-col justify-between pt-32 pb-14 bg-[#080F1F] overflow-hidden border-b border-white/[0.06]"
    >
      {/* Background Architectural Grid & Subtle Radial Ambient */}
      <div
        ref={backgroundRef}
        className="absolute inset-0 bg-tech-grid opacity-70 pointer-events-none"
      >
        <div className="absolute top-0 right-1/4 w-[600px] h-[500px] bg-gradient-to-br from-[#2563EB]/15 via-[#60A5FA]/5 to-transparent rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-1/3 left-10 w-[350px] h-[350px] bg-[#60A5FA]/8 rounded-full blur-[90px] pointer-events-none" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full my-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column: Editorial Display Typography & CTAs */}
          <div className="lg:col-span-7 space-y-7">
            {/* Architectural Eyebrow */}
            <div ref={eyebrowRef} className="flex items-center gap-3">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#60A5FA] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#2563EB]" />
              </span>
              <span className="font-mono text-xs uppercase tracking-widest text-[#60A5FA] font-medium">
                TRACE://DIGITAL-SOLUTIONS · SPEC.2026
              </span>
              <span className="h-px w-12 bg-white/10 hidden sm:block" />
            </div>

            {/* Display Headline with Masked Spans */}
            <h1 className="text-4xl sm:text-6xl lg:text-6.5xl font-extrabold tracking-tight text-[#F8FAFC] font-[family-name:var(--font-space-grotesk)] leading-[1.04]">
              <span className="text-mask block">
                <span ref={headlineLine1Ref} className="char-wrap">
                  Build Smarter.
                </span>
              </span>
              <span className="text-mask block">
                <span
                  ref={headlineLine2Ref}
                  className="char-wrap text-transparent bg-clip-text bg-gradient-to-r from-[#60A5FA] via-[#3B82F6] to-[#93C5FD]"
                >
                  Create Impact.
                </span>
              </span>
              <span className="text-mask block">
                <span ref={headlineLine3Ref} className="char-wrap">
                  Scale Beyond.
                </span>
              </span>
            </h1>

            {/* Supporting Editorial Paragraph */}
            <p
              ref={descRef}
              className="text-base sm:text-lg text-[#94A3B8] max-w-xl leading-relaxed font-normal"
            >
              {SITE_CONFIG.positioning}
            </p>

            {/* CTAs with Motion spring states */}
            <div ref={ctaRef} className="flex flex-wrap items-center gap-4 pt-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleScrollClick("#contact")}
                className="inline-flex items-center gap-3 px-7 py-3.5 rounded-full text-xs font-semibold uppercase tracking-wider font-mono text-white bg-[#2563EB] hover:bg-[#1D4ED8] shadow-lg shadow-[#2563EB]/25 border border-[#60A5FA]/40 transition-colors"
              >
                <span>Start a Project</span>
                <ArrowUpRight className="w-4 h-4" />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleScrollClick("#projects")}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full text-xs font-semibold uppercase tracking-wider font-mono text-[#F8FAFC] bg-[#0C172E] hover:bg-[#101C32] border border-white/10 hover:border-[#60A5FA]/40 transition-all"
              >
                <span>Explore Work</span>
                <ArrowDown className="w-3.5 h-3.5 text-[#60A5FA]" />
              </motion.button>
            </div>
          </div>

          {/* Right Column: Architectural System Blueprint Console */}
          <div className="lg:col-span-5 relative">
            <div
              ref={blueprintRef}
              className="studio-surface rounded-xl p-5 sm:p-6 backdrop-blur-xl relative overflow-hidden"
            >
              {/* Terminal Blueprint Bar */}
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-[#60A5FA]" />
                  <span className="font-mono text-xs text-white/90 font-medium">
                    SYS://ARCH.RUNBOOK
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span className="font-mono text-[10px] text-emerald-400 uppercase tracking-wider">
                    OPERATIONAL
                  </span>
                </div>
              </div>

              {/* Architectural Telemetry Stream */}
              <div className="py-4 space-y-3 font-mono text-xs">
                <div className="p-3 rounded-lg bg-[#080F1F] border border-white/[0.06] flex items-center justify-between">
                  <span className="text-[#94A3B8]">STACK LATENCY</span>
                  <span className="text-white font-bold">&lt; 120ms (Edge Route)</span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-lg bg-[#080F1F] border border-white/[0.06]">
                    <div className="text-[10px] text-[#94A3B8] mb-1">TYPE COVERAGE</div>
                    <div className="text-white font-bold text-sm">100% STRICT</div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#080F1F] border border-white/[0.06]">
                    <div className="text-[10px] text-[#94A3B8] mb-1">PIPELINE RUNTIME</div>
                    <div className="text-[#60A5FA] font-bold text-sm">NEXT 16 + SSG</div>
                  </div>
                </div>

                {/* Node Execution Schematic */}
                <div className="p-3.5 rounded-lg bg-[#080F1F] border border-white/[0.06] space-y-2">
                  <div className="text-[10px] uppercase tracking-wider text-[#94A3B8] flex items-center justify-between">
                    <span>EXECUTION FLOW</span>
                    <span className="text-[#60A5FA]">v2.4</span>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 text-center text-[10px]">
                    <div className="p-2 rounded bg-[#0C172E] border border-white/[0.06]">
                      <Database className="w-3.5 h-3.5 text-[#60A5FA] mx-auto mb-1" />
                      <span>Data Pipeline</span>
                    </div>
                    <div className="p-2 rounded bg-[#0C172E] border border-[#2563EB]/40">
                      <Cpu className="w-3.5 h-3.5 text-[#3B82F6] mx-auto mb-1" />
                      <span>AI Model</span>
                    </div>
                    <div className="p-2 rounded bg-[#0C172E] border border-white/[0.06]">
                      <Network className="w-3.5 h-3.5 text-emerald-400 mx-auto mb-1" />
                      <span>Deliverable</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Blueprint Footer */}
              <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between text-[11px] font-mono text-[#94A3B8]">
                <span>TRACE LABS DIGITAL STUDIO</span>
                <span className="text-white">GLOBAL CLIENTS</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Technical Spec Band */}
      <div
        ref={specBandRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-8 mt-auto border-t border-white/[0.06]"
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 font-mono text-xs text-[#94A3B8]">
          <div className="flex items-center gap-2">
            <span className="text-[#60A5FA] font-bold">01/</span>
            <span>Software Engineering</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#60A5FA] font-bold">02/</span>
            <span>Data Intelligence</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#60A5FA] font-bold">03/</span>
            <span>AI Solutions</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#60A5FA] font-bold">04/</span>
            <span>Automation</span>
          </div>
        </div>
      </div>
    </section>
  );
}
