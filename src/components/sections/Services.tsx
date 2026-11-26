"use client";

import React, { useState, useEffect, useRef } from "react";
import { ArrowUpRight, Check, Code, BarChart2, Sparkles, Workflow } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, AnimatePresence } from "framer-motion";
import { SERVICES } from "@/lib/constants";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

export function Services() {
  const [activeServiceId, setActiveServiceId] = useState(SERVICES[0].id);
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const { scrollTo } = useSmoothScroll();

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // Masked heading reveal on scroll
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

      // Editorial service items stagger reveal
      if (listRef.current) {
        gsap.fromTo(
          listRef.current.children,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.12,
            ease: "power2.out",
            scrollTrigger: {
              trigger: listRef.current,
              start: "top 80%",
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const activeService = SERVICES.find((s) => s.id === activeServiceId) || SERVICES[0];

  const handleInquire = (serviceTitle: string) => {
    const selectEl = document.getElementById("service-select") as HTMLSelectElement | null;
    if (selectEl) {
      selectEl.value = serviceTitle;
      selectEl.dispatchEvent(new Event("change", { bubbles: true }));
    }
    scrollTo("#contact", { offset: -70, duration: 1.2 });
  };

  // Dedicated architectural diagrams per discipline
  const renderArchitecturalDiagram = (id: string) => {
    switch (id) {
      case "web-app-dev":
        return (
          <div className="p-5 rounded-xl bg-[#FAFAFA] border border-neutral-200 font-mono text-xs space-y-3">
            <div className="flex items-center justify-between text-neutral-500 pb-2 border-b border-neutral-200">
              <span className="flex items-center gap-1.5 text-[#EA580C] font-semibold">
                <Code className="w-3.5 h-3.5" />
                <span>RUNTIME ARCHITECTURE</span>
              </span>
              <span>REST / GRAPHQL / SSG</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
              <div className="p-2.5 rounded bg-white border border-neutral-200">
                <span className="text-neutral-500 block mb-1">CLIENT TIER</span>
                <span className="text-neutral-900 font-semibold">Next.js 16 + React</span>
              </div>
              <div className="p-2.5 rounded bg-orange-50 border border-orange-300">
                <span className="text-[#C2410C] block mb-1">API LAYER</span>
                <span className="text-neutral-900 font-semibold">Node &amp; Edge Routes</span>
              </div>
              <div className="p-2.5 rounded bg-white border border-neutral-200">
                <span className="text-neutral-500 block mb-1">DATABASE</span>
                <span className="text-neutral-900 font-semibold">PostgreSQL / Redis</span>
              </div>
            </div>
            <div className="p-2.5 rounded bg-white text-[11px] text-neutral-600 border border-neutral-200">
              &gt; Strict TypeScript and Zod checks on every request.
            </div>
          </div>
        );
      case "data-bi":
        return (
          <div className="p-5 rounded-xl bg-[#FAFAFA] border border-neutral-200 font-mono text-xs space-y-3">
            <div className="flex items-center justify-between text-neutral-500 pb-2 border-b border-neutral-200">
              <span className="flex items-center gap-1.5 text-[#EA580C] font-semibold">
                <BarChart2 className="w-3.5 h-3.5" />
                <span>DATA PIPELINE TELEMETRY</span>
              </span>
              <span>ETL / REAL-TIME</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
              <div className="p-2.5 rounded bg-white border border-neutral-200">
                <span className="text-neutral-500 block mb-1">INGESTION</span>
                <span className="text-neutral-900 font-semibold">Parquet / Streams</span>
              </div>
              <div className="p-2.5 rounded bg-orange-50 border border-orange-300">
                <span className="text-[#C2410C] block mb-1">MODELING</span>
                <span className="text-neutral-900 font-semibold">Time-Series Forecast</span>
              </div>
              <div className="p-2.5 rounded bg-white border border-neutral-200">
                <span className="text-neutral-500 block mb-1">DASHBOARDS</span>
                <span className="text-neutral-900 font-semibold">Executive Metrics</span>
              </div>
            </div>
            <div className="p-2.5 rounded bg-white text-[11px] text-neutral-600 border border-neutral-200">
              &gt; Automated daily syncs, trend checks, and clean KPI views.
            </div>
          </div>
        );
      case "ai-solutions":
        return (
          <div className="p-5 rounded-xl bg-[#FAFAFA] border border-neutral-200 font-mono text-xs space-y-3">
            <div className="flex items-center justify-between text-neutral-500 pb-2 border-b border-neutral-200">
              <span className="flex items-center gap-1.5 text-[#EA580C] font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>COGNITIVE RAG SYSTEM</span>
              </span>
              <span>EMBEDDINGS + LLM</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
              <div className="p-2.5 rounded bg-white border border-neutral-200">
                <span className="text-neutral-500 block mb-1">KNOWLEDGE BASE</span>
                <span className="text-neutral-900 font-semibold">Vector Embeddings</span>
              </div>
              <div className="p-2.5 rounded bg-orange-50 border border-orange-300">
                <span className="text-[#C2410C] block mb-1">ORCHESTRATION</span>
                <span className="text-neutral-900 font-semibold">Guardrails + Eval</span>
              </div>
              <div className="p-2.5 rounded bg-white border border-neutral-200">
                <span className="text-neutral-500 block mb-1">DELIVERY</span>
                <span className="text-neutral-900 font-semibold">Structured JSON</span>
              </div>
            </div>
            <div className="p-2.5 rounded bg-white text-[11px] text-neutral-600 border border-neutral-200">
              &gt; Grounded in your own documents with output validation.
            </div>
          </div>
        );
      case "process-automation":
        return (
          <div className="p-5 rounded-xl bg-[#FAFAFA] border border-neutral-200 font-mono text-xs space-y-3">
            <div className="flex items-center justify-between text-neutral-500 pb-2 border-b border-neutral-200">
              <span className="flex items-center gap-1.5 text-[#EA580C] font-semibold">
                <Workflow className="w-3.5 h-3.5" />
                <span>EVENT DISPATCH PIPELINE</span>
              </span>
              <span>WEBHOOKS + QUEUES</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
              <div className="p-2.5 rounded bg-white border border-neutral-200">
                <span className="text-neutral-500 block mb-1">TRIGGERS</span>
                <span className="text-neutral-900 font-semibold">Event Webhooks</span>
              </div>
              <div className="p-2.5 rounded bg-orange-50 border border-orange-300">
                <span className="text-[#C2410C] block mb-1">MIDDLEWARE</span>
                <span className="text-neutral-900 font-semibold">Scheduled Workers</span>
              </div>
              <div className="p-2.5 rounded bg-white border border-neutral-200">
                <span className="text-neutral-500 block mb-1">DESTINATION</span>
                <span className="text-neutral-900 font-semibold">CRM / ERP / Billing</span>
              </div>
            </div>
            <div className="p-2.5 rounded bg-white text-[11px] text-neutral-600 border border-neutral-200">
              &gt; Automatic retries and failure alerts built in.
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <section
      ref={sectionRef}
      id="services"
      aria-label="Capabilities"
      className="py-28 bg-white relative border-b border-neutral-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Header */}
        <div ref={headingRef} className="max-w-3xl mb-16">
          <div className="font-mono text-xs text-[#EA580C] font-semibold uppercase tracking-widest mb-3 flex items-center gap-2">
            <span>01 // SERVICES</span>
            <span className="h-px w-8 bg-orange-300" />
            <span>WHAT WE BUILD</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-neutral-900 font-[family-name:var(--font-space-grotesk)] tracking-tight leading-tight">
            Four ways we help your business
          </h2>
          <p className="mt-4 text-base sm:text-lg text-neutral-600 leading-relaxed">
            Every team has different bottlenecks. Pick the area where you need help most, or combine a few into one project.
          </p>
        </div>

        {/* Editorial Dossier: Asymmetric Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Interactive Service Selectors */}
          <div ref={listRef} className="lg:col-span-5 space-y-3">
            {SERVICES.map((service, idx) => {
              const isSelected = service.id === activeServiceId;
              return (
                <button
                  key={service.id}
                  onClick={() => setActiveServiceId(service.id)}
                  className={`w-full text-left p-5 sm:p-6 rounded-xl border transition-all duration-300 relative flex flex-col justify-between ${
                    isSelected
                      ? "bg-orange-50/60 border-orange-300 shadow-sm"
                      : "bg-white border-neutral-200 hover:border-orange-200 hover:bg-neutral-50"
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-2">
                    <span className="font-mono text-xs font-bold text-[#EA580C]">0{idx + 1}</span>
                    <span
                      className={`font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded border ${
                        isSelected
                          ? "bg-white text-[#C2410C] border-orange-200"
                          : "bg-neutral-100 text-neutral-600 border-neutral-200"
                      }`}
                    >
                      {service.badge}
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-bold text-neutral-900 font-[family-name:var(--font-space-grotesk)] mb-1">
                    {service.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-neutral-600 line-clamp-2 leading-relaxed">
                    {service.description}
                  </p>

                  {isSelected && (
                    <motion.div
                      layoutId="active-service-bar"
                      className="absolute left-0 top-0 bottom-0 w-1 bg-[#EA580C] rounded-l-xl"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Right Column: Active Discipline Deep Dive */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeService.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="studio-surface rounded-2xl p-7 sm:p-9 space-y-6"
              >
                {/* Header */}
                <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
                  <div>
                    <span className="font-mono text-xs text-[#EA580C] font-semibold uppercase tracking-wider block mb-1">
                      SERVICE OVERVIEW
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 font-[family-name:var(--font-space-grotesk)]">
                      {activeService.title}
                    </h3>
                  </div>
                  <span className="font-mono text-xs text-neutral-400 hidden sm:block">
                    TRACE-{activeService.id.toUpperCase()}
                  </span>
                </div>

                {/* Narrative Description */}
                <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                  {activeService.description}
                </p>

                {/* Dynamic Architectural Schematic */}
                <div>
                  <div className="font-mono text-xs text-neutral-500 uppercase tracking-wider mb-2">
                    How It Fits Together
                  </div>
                  {renderArchitecturalDiagram(activeService.id)}
                </div>

                {/* Core Competencies Checklist */}
                <div className="space-y-3 pt-2">
                  <div className="font-mono text-xs text-neutral-500 uppercase tracking-wider">
                    What&apos;s Included
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {activeService.capabilities.map((cap) => (
                      <div
                        key={cap}
                        className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#FAFAFA] border border-neutral-200 text-xs text-neutral-700"
                      >
                        <Check className="w-3.5 h-3.5 text-[#EA580C] shrink-0 mt-0.5" />
                        <span>{cap}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Inquiry Action */}
                <div className="pt-6 border-t border-neutral-200 flex items-center justify-between flex-wrap gap-4">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleInquire(activeService.title)}
                    className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider font-mono text-white bg-[#EA580C] hover:bg-[#C2410C] transition-colors shadow-sm"
                  >
                    <span>Discuss This Service</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </motion.button>

                  <span className="font-mono text-xs text-neutral-500">
                    Replies within 24 hours
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
