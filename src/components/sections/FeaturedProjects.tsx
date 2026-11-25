"use client";

import React, { useEffect, useRef, useState } from "react";
import { ExternalLink, Check, Layers, Sparkles, Code2 } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { FEATURED_PROJECTS } from "@/lib/constants";

export function FeaturedProjects() {
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const projectsContainerRef = useRef<HTMLDivElement>(null);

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

      // Asymmetric cards reveal
      if (projectsContainerRef.current) {
        const projectElements = projectsContainerRef.current.querySelectorAll(".project-card");
        projectElements.forEach((el, index) => {
          gsap.fromTo(
            el,
            { y: 40, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.8,
              delay: index * 0.15,
              ease: "power2.out",
              scrollTrigger: {
                trigger: el,
                start: "top 82%",
              },
            }
          );
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [activeFilter]);

  const filteredProjects =
    activeFilter === "all"
      ? FEATURED_PROJECTS
      : FEATURED_PROJECTS.filter((p) =>
          activeFilter === "production"
            ? p.classification === "Client Production"
            : activeFilter === "rnd"
            ? p.classification === "Internal R&D"
            : p.classification === "Showcase Platform"
        );

  const getClassificationTag = (classification: string) => {
    switch (classification) {
      case "Client Production":
        return "text-emerald-400 border-emerald-500/30 bg-emerald-500/10";
      case "Internal R&D":
        return "text-amber-400 border-amber-500/30 bg-amber-500/10";
      case "Showcase Platform":
        return "text-blue-400 border-blue-500/30 bg-blue-500/10";
      default:
        return "text-white border-white/20 bg-white/5";
    }
  };

  return (
    <section
      ref={sectionRef}
      id="projects"
      aria-label="Verified Case Studies"
      className="py-28 bg-[#080F1F] relative border-b border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div ref={headingRef} className="max-w-3xl mb-14">
          <div className="font-mono text-xs text-[#60A5FA] uppercase tracking-widest mb-3 flex items-center gap-2">
            <span>02 // PORTFOLIO</span>
            <span className="h-px w-8 bg-[#60A5FA]/30" />
            <span>VERIFIED CASE STUDIES</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white font-[family-name:var(--font-space-grotesk)] tracking-tight leading-tight">
            Selected Engineering Case Studies
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#94A3B8] leading-relaxed">
            Honest architectural demonstrations spanning deployed production systems, applied machine learning R&D, and modern web platforms.
          </p>

          {/* Filter Pills with Motion layout */}
          <div className="flex items-center gap-2 mt-8 flex-wrap">
            {[
              { id: "all", label: "All Projects" },
              { id: "production", label: "Production Solutions" },
              { id: "rnd", label: "Applied R&D" },
              { id: "showcase", label: "Internal Platform" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id)}
                className={`relative px-4 py-1.5 rounded-full text-xs font-mono font-medium transition-colors ${
                  activeFilter === tab.id ? "text-white" : "text-[#94A3B8] hover:text-white"
                }`}
              >
                {activeFilter === tab.id && (
                  <motion.div
                    layoutId="active-project-filter"
                    className="absolute inset-0 bg-[#2563EB] rounded-full -z-10 shadow-sm"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Asymmetric Showcase Container */}
        <div ref={projectsContainerRef} className="space-y-12">
          {filteredProjects.map((project, idx) => {
            const isFeaturedHero = idx === 0 && activeFilter === "all";

            return (
              <article
                key={project.id}
                className={`project-card studio-surface rounded-2xl overflow-hidden transition-all duration-300 ${
                  isFeaturedHero ? "p-8 sm:p-10 border-white/[0.12]" : "p-7 sm:p-8"
                }`}
              >
                <div
                  className={`grid grid-cols-1 ${
                    isFeaturedHero ? "lg:grid-cols-12 gap-10" : "lg:grid-cols-12 gap-8"
                  } items-center`}
                >
                  {/* Left Metadata & Highlights */}
                  <div className={isFeaturedHero ? "lg:col-span-7 space-y-5" : "lg:col-span-6 space-y-4"}>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-[#60A5FA]">CASE // 0{idx + 1}</span>
                      <span
                        className={`font-mono text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${getClassificationTag(
                          project.classification
                        )}`}
                      >
                        {project.classification}
                      </span>
                      <span className="font-mono text-xs text-[#94A3B8] hidden sm:inline">
                        {project.category}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-2xl sm:text-3xl font-extrabold text-white font-[family-name:var(--font-space-grotesk)]">
                        {project.title}
                      </h3>
                      <p className="font-mono text-xs text-[#60A5FA] mt-1">
                        {project.subtitle}
                      </p>
                    </div>

                    <p className="text-sm sm:text-base text-[#94A3B8] leading-relaxed">
                      {project.description}
                    </p>

                    {/* Highlights */}
                    <div className="space-y-2 pt-2">
                      <div className="font-mono text-xs text-white/70 uppercase tracking-wider">
                        Key Engineering Highlights
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#94A3B8]">
                        {project.highlights.map((h, i) => (
                          <div key={i} className="flex items-start gap-2">
                            <Check className="w-3.5 h-3.5 text-[#60A5FA] shrink-0 mt-0.5" />
                            <span>{h}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Stack Badges */}
                    <div className="pt-2 flex flex-wrap gap-1.5">
                      {project.technologies.map((t) => (
                        <span
                          key={t}
                          className="px-2.5 py-1 rounded bg-[#080F1F] text-[11px] font-mono text-[#94A3B8] border border-white/[0.06]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    {/* Action */}
                    <div className="pt-4">
                      {project.demoUrl ? (
                        <motion.a
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          href={project.demoUrl}
                          target={project.demoUrl.startsWith("http") ? "_blank" : "_self"}
                          rel={project.demoUrl.startsWith("http") ? "noopener noreferrer" : undefined}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider font-mono text-white bg-[#2563EB] hover:bg-[#1D4ED8] transition-colors shadow-sm"
                        >
                          <span>{project.demoUrl.startsWith("http") ? "Launch Live Platform" : "View Architecture"}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </motion.a>
                      ) : (
                        <span className="font-mono text-xs text-[#94A3B8]">
                          Internal Studio R&D — Proof of Concept
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right Schematic Visual Preview */}
                  <div className={isFeaturedHero ? "lg:col-span-5" : "lg:col-span-6"}>
                    <div className="p-6 rounded-xl bg-[#080F1F] border border-white/[0.08] relative overflow-hidden font-mono text-xs">
                      {/* Architectural Mockup Header */}
                      <div className="flex items-center justify-between pb-3 border-b border-white/[0.06] mb-4">
                        <div className="flex items-center gap-2">
                          {project.id === "caterflow" && <Layers className="w-4 h-4 text-[#60A5FA]" />}
                          {project.id === "foresight-iq" && <Sparkles className="w-4 h-4 text-amber-400" />}
                          {project.id === "trace-labs-platform" && <Code2 className="w-4 h-4 text-blue-400" />}
                          <span className="text-white font-semibold">{project.title.toLowerCase()}://app</span>
                        </div>
                        <span className="text-[10px] text-emerald-400 uppercase tracking-wider">
                          READY
                        </span>
                      </div>

                      {/* Mockup Body Content */}
                      {project.id === "caterflow" && (
                        <div className="space-y-3">
                          <div className="p-3 rounded bg-[#0C172E] border border-white/[0.06]">
                            <div className="text-[#94A3B8] text-[10px]">ORDER ORCHESTRATION</div>
                            <div className="text-white font-bold text-sm">Real-time Kitchen Dispatch</div>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-[10px]">
                            <div className="p-2 rounded bg-[#0C172E] border border-white/[0.06]">
                              <span className="text-[#94A3B8] block">MENU TIERS</span>
                              <span className="text-[#60A5FA] font-bold">Dynamic Pricing</span>
                            </div>
                            <div className="p-2 rounded bg-[#0C172E] border border-white/[0.06]">
                              <span className="text-[#94A3B8] block">STACK</span>
                              <span className="text-white font-bold">Laravel + Alpine</span>
                            </div>
                          </div>
                          <div className="p-2.5 rounded bg-[#0C172E] border border-white/[0.06] flex items-center justify-between text-[11px]">
                            <span className="text-[#94A3B8]">DEMO URL</span>
                            <span className="text-[#60A5FA]">caterflow-chi.vercel.app</span>
                          </div>
                        </div>
                      )}

                      {project.id === "foresight-iq" && (
                        <div className="space-y-3">
                          <div className="p-3 rounded bg-[#0C172E] border border-white/[0.06]">
                            <div className="text-[#94A3B8] text-[10px]">TIME-SERIES INFERENCE</div>
                            <div className="text-amber-400 font-bold text-sm">Hyperparameter Auto-Tuning</div>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-[10px]">
                            <div className="p-2 rounded bg-[#0C172E] border border-white/[0.06]">
                              <span className="text-[#94A3B8] block">INTERVAL</span>
                              <span className="text-white font-bold">95% Confidence</span>
                            </div>
                            <div className="p-2 rounded bg-[#0C172E] border border-white/[0.06]">
                              <span className="text-[#94A3B8] block">ENGINE</span>
                              <span className="text-amber-400 font-bold">FastAPI + Scikit</span>
                            </div>
                          </div>
                          <div className="p-2.5 rounded bg-[#0C172E] border border-white/[0.06] flex items-center justify-between text-[11px]">
                            <span className="text-[#94A3B8]">STATUS</span>
                            <span className="text-white font-bold">In-House Evaluation</span>
                          </div>
                        </div>
                      )}

                      {project.id === "trace-labs-platform" && (
                        <div className="space-y-3">
                          <div className="p-3 rounded bg-[#0C172E] border border-white/[0.06]">
                            <div className="text-[#94A3B8] text-[10px]">CORE PLATFORM</div>
                            <div className="text-blue-400 font-bold text-sm">Next.js 16 + Lenis + GSAP</div>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-[10px]">
                            <div className="p-2 rounded bg-[#0C172E] border border-white/[0.06]">
                              <span className="text-[#94A3B8] block">TYPE SAFETY</span>
                              <span className="text-white font-bold">Zod + Strict TS</span>
                            </div>
                            <div className="p-2 rounded bg-[#0C172E] border border-white/[0.06]">
                              <span className="text-[#94A3B8] block">DISPATCH</span>
                              <span className="text-[#60A5FA] font-bold">Resend Relay</span>
                            </div>
                          </div>
                          <div className="p-2.5 rounded bg-[#0C172E] border border-white/[0.06] flex items-center justify-between text-[11px]">
                            <span className="text-[#94A3B8]">DEPLOYMENT</span>
                            <span className="text-white font-bold">Vercel Edge</span>
                          </div>
                        </div>
                      )}

                      {/* Accent corner ambient */}
                      <div className="absolute -bottom-4 -right-4 w-28 h-28 bg-[#2563EB]/15 rounded-full blur-xl pointer-events-none" />
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
