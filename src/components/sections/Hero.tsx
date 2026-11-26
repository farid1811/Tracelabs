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
        { opacity: 0, scale: 0.98 },
        { opacity: 1, scale: 1, duration: 1.0, ease: "power2.out" }
      )
        // Step B: Eyebrow masked entrance
        .fromTo(
          eyebrowRef.current,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65 },
          "-=0.7"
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
          { y: 28, opacity: 0, scale: 0.98 },
          { y: 0, opacity: 1, scale: 1, duration: 0.85, ease: "power3.out" },
          "-=0.6"
        )
        // Step G: Bottom technical spec band reveal
        .fromTo(
          specBandRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.7 },
          "-=0.3"
        );

      // Subtle parallax on the blueprint card as user scrolls
      if (blueprintRef.current && heroRef.current) {
        gsap.to(blueprintRef.current, {
          y: -36,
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
      className="relative min-h-[95vh] flex flex-col justify-between pt-32 pb-14 bg-white overflow-hidden border-b border-neutral-200"
    >
      {/* Clean Background Grid & Subtle Warm Orange Wash */}
      <div
        ref={backgroundRef}
        className="absolute inset-0 bg-tech-grid opacity-80 pointer-events-none"
      >
        <div className="absolute -top-24 right-1/4 w-[560px] h-[460px] bg-gradient-to-br from-orange-100/70 via-orange-50/40 to-transparent rounded-full blur-[110px] pointer-events-none" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full my-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column: Editorial Display Typography & CTAs */}
          <div className="lg:col-span-7 space-y-7">
            {/* Architectural Eyebrow */}
            <div ref={eyebrowRef} className="flex items-center gap-3">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F97316] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#EA580C]" />
              </span>
              <span className="font-mono text-xs uppercase tracking-widest text-[#EA580C] font-semibold">
                Available for new projects · 2026
              </span>
              <span className="h-px w-12 bg-neutral-200 hidden sm:block" />
            </div>

            {/* Display Headline with Masked Spans */}
            <h1 className="text-4xl sm:text-6xl lg:text-[4.25rem] font-extrabold tracking-tight text-neutral-900 font-[family-name:var(--font-space-grotesk)] leading-[1.06]">
              <span className="text-mask block">
                <span ref={headlineLine1Ref} className="char-wrap">
                  Have an idea?{" "}
                </span>
              </span>
              <span className="text-mask block">
                <span
                  ref={headlineLine2Ref}
                  className="char-wrap text-transparent bg-clip-text bg-gradient-to-r from-[#EA580C] via-[#F97316] to-[#FB923C]"
                >
                  Let&apos;s build{" "}
                </span>
              </span>
              <span className="text-mask block">
                <span ref={headlineLine3Ref} className="char-wrap">
                  something real.
                </span>
              </span>
            </h1>

            {/* Supporting Editorial Paragraph */}
            <p
              ref={descRef}
              className="text-base sm:text-lg text-neutral-600 max-w-xl leading-relaxed font-normal"
            >
              {SITE_CONFIG.positioning}
            </p>

            {/* CTAs with Motion spring states */}
            <div ref={ctaRef} className="flex flex-wrap items-center gap-4 pt-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleScrollClick("#contact")}
                className="inline-flex items-center gap-3 px-7 py-3.5 rounded-full text-xs font-semibold uppercase tracking-wider font-mono text-white bg-[#EA580C] hover:bg-[#C2410C] shadow-md shadow-orange-500/20 transition-colors"
              >
                <span>Start a Project</span>
                <ArrowUpRight className="w-4 h-4" />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleScrollClick("#projects")}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full text-xs font-semibold uppercase tracking-wider font-mono text-neutral-900 bg-white hover:bg-orange-50 border border-neutral-200 hover:border-orange-300 transition-all"
              >
                <span>See Our Work</span>
                <ArrowDown className="w-3.5 h-3.5 text-[#EA580C]" />
              </motion.button>
            </div>
          </div>

          {/* Right Column: Clean Studio Stack Card */}
          <div className="lg:col-span-5 relative">
            <div
              ref={blueprintRef}
              className="studio-surface rounded-2xl p-5 sm:p-6 relative overflow-hidden"
            >
              {/* Terminal Blueprint Bar */}
              <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-[#EA580C]" />
                  <span className="font-mono text-xs text-neutral-900 font-semibold">
                    SYS://ARCH.RUNBOOK
                  </span>
                </div>
                <div className="flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-orange-50 border border-orange-200">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#EA580C]" />
                  <span className="font-mono text-[10px] text-[#C2410C] font-semibold uppercase tracking-wider">
                    OPERATIONAL
                  </span>
                </div>
              </div>

              {/* Architectural Telemetry Stream */}
              <div className="py-4 space-y-3 font-mono text-xs">
                <div className="p-3 rounded-lg bg-[#FAFAFA] border border-neutral-200 flex items-center justify-between">
                  <span className="text-neutral-500">STACK LATENCY</span>
                  <span className="text-neutral-900 font-bold">&lt; 120ms (Edge Route)</span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-lg bg-[#FAFAFA] border border-neutral-200">
                    <div className="text-[10px] text-neutral-500 mb-1">TYPE COVERAGE</div>
                    <div className="text-neutral-900 font-bold text-sm">100% STRICT</div>
                  </div>
                  <div className="p-3 rounded-lg bg-orange-50/70 border border-orange-200">
                    <div className="text-[10px] text-[#C2410C] mb-1">PIPELINE RUNTIME</div>
                    <div className="text-[#EA580C] font-bold text-sm">NEXT 16 + SSG</div>
                  </div>
                </div>

                {/* Node Execution Schematic */}
                <div className="p-3.5 rounded-lg bg-[#FAFAFA] border border-neutral-200 space-y-2">
                  <div className="text-[10px] uppercase tracking-wider text-neutral-500 flex items-center justify-between">
                    <span>EXECUTION FLOW</span>
                    <span className="text-[#EA580C] font-semibold">v2.4</span>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 text-center text-[10px]">
                    <div className="p-2 rounded bg-white border border-neutral-200 text-neutral-800">
                      <Database className="w-3.5 h-3.5 text-[#EA580C] mx-auto mb-1" />
                      <span>Data Pipeline</span>
                    </div>
                    <div className="p-2 rounded bg-orange-50 border border-orange-300 text-neutral-900 font-medium">
                      <Cpu className="w-3.5 h-3.5 text-[#EA580C] mx-auto mb-1" />
                      <span>AI Model</span>
                    </div>
                    <div className="p-2 rounded bg-white border border-neutral-200 text-neutral-800">
                      <Network className="w-3.5 h-3.5 text-[#EA580C] mx-auto mb-1" />
                      <span>Deliverable</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Blueprint Footer */}
              <div className="pt-3 border-t border-neutral-200 flex items-center justify-between text-[11px] font-mono text-neutral-500">
                <span>TRACE LABS DIGITAL STUDIO</span>
                <span className="text-neutral-900 font-semibold">GLOBAL CLIENTS</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Technical Spec Band */}
      <div
        ref={specBandRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-8 mt-auto border-t border-neutral-200"
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 font-mono text-xs text-neutral-600">
          <div className="flex items-center gap-2">
            <span className="text-[#EA580C] font-bold">01/</span>
            <span>Web &amp; Software</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#EA580C] font-bold">02/</span>
            <span>Data &amp; BI</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#EA580C] font-bold">03/</span>
            <span>Practical AI</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#EA580C] font-bold">04/</span>
            <span>Automation</span>
          </div>
        </div>
      </div>
    </section>
  );
}
