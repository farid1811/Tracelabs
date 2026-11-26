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
            ? p.classification === "Live Product"
            : activeFilter === "rnd"
            ? p.classification === "Internal R&D"
            : p.classification === "Showcase Platform"
        );

  const getClassificationTag = (classification: string) => {
    switch (classification) {
      case "Live Product":
        return "text-[#C2410C] border-orange-300 bg-orange-50";
      case "Internal R&D":
        return "text-neutral-700 border-neutral-300 bg-neutral-100";
      case "Showcase Platform":
        return "text-[#EA580C] border-orange-200 bg-white";
      default:
        return "text-neutral-700 border-neutral-200 bg-neutral-50";
    }
  };

  return (
    <section
      ref={sectionRef}
      id="projects"
      aria-label="Selected Projects"
      className="py-28 bg-white relative border-b border-neutral-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div ref={headingRef} className="max-w-3xl mb-14">
          <div className="font-mono text-xs text-[#EA580C] font-semibold uppercase tracking-widest mb-3 flex items-center gap-2">
            <span>02 // WORK</span>
            <span className="h-px w-8 bg-orange-300" />
            <span>SELECTED PROJECTS</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-neutral-900 font-[family-name:var(--font-space-grotesk)] tracking-tight leading-tight">
            Things we&apos;ve built
          </h2>
          <p className="mt-4 text-base sm:text-lg text-neutral-600 leading-relaxed">
            A look at recent projects we&apos;ve designed and built, from live web apps to internal prototypes and our own studio site.
          </p>

          {/* Filter Pills with Motion layout */}
          <div className="flex items-center gap-2 mt-8 flex-wrap">
            {[
              { id: "all", label: "All Projects" },
              { id: "production", label: "Live Product" },
              { id: "rnd", label: "In-House R&D" },
              { id: "showcase", label: "Studio Site" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id)}
                className={`relative px-4 py-1.5 rounded-full text-xs font-mono font-medium transition-colors ${
                  activeFilter === tab.id
                    ? "text-white"
                    : "text-neutral-600 hover:text-neutral-900 bg-neutral-100"
                }`}
              >
                {activeFilter === tab.id && (
                  <motion.div
                    layoutId="active-project-filter"
                    className="absolute inset-0 bg-[#EA580C] rounded-full -z-10 shadow-xs"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Asymmetric Showcase Container */}
        <div ref={projectsContainerRef} className="space-y-10">
          {filteredProjects.map((project, idx) => {
            const isFeaturedHero = idx === 0 && activeFilter === "all";

            return (
              <article
                key={project.id}
                className={`project-card studio-surface rounded-2xl overflow-hidden transition-all duration-300 ${
                  isFeaturedHero ? "p-8 sm:p-10" : "p-7 sm:p-8"
                }`}
              >
                <div
                  className={`grid grid-cols-1 ${
                    isFeaturedHero ? "lg:grid-cols-12 gap-10" : "lg:grid-cols-12 gap-8"
                  } items-center`}
                >
                  {/* Left Metadata & Highlights */}
                  <div className={isFeaturedHero ? "lg:col-span-7 space-y-5" : "lg:col-span-6 space-y-4"}>
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="font-mono text-xs font-bold text-[#EA580C]">PROJECT // 0{idx + 1}</span>
                      <span
                        className={`font-mono text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${getClassificationTag(
                          project.classification
                        )}`}
                      >
                        {project.classification}
                      </span>
                      <span className="font-mono text-xs text-neutral-500 hidden sm:inline">
                        {project.category}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 font-[family-name:var(--font-space-grotesk)]">
                        {project.title}
                      </h3>
                      <p className="font-mono text-xs text-[#EA580C] font-medium mt-1">
                        {project.subtitle}
                      </p>
                    </div>

                    <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                      {project.description}
                    </p>

                    {/* Highlights */}
                    <div className="space-y-2 pt-2">
                      <div className="font-mono text-xs text-neutral-500 uppercase tracking-wider">
                        What we built
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-neutral-700">
                        {project.highlights.map((h, i) => (
                          <div key={i} className="flex items-start gap-2">
                            <Check className="w-3.5 h-3.5 text-[#EA580C] shrink-0 mt-0.5" />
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
                          className="px-2.5 py-1 rounded bg-[#FAFAFA] text-[11px] font-mono text-neutral-700 border border-neutral-200"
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
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider font-mono text-white bg-[#EA580C] hover:bg-[#C2410C] transition-colors shadow-xs"
                        >
                          <span>{project.demoUrl.startsWith("http") ? "View Live Demo" : "Back to Top"}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </motion.a>
                      ) : (
                        <span className="font-mono text-xs text-neutral-500">
                          In-House R&amp;D Prototype
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right Schematic Visual Preview */}
                  <div className={isFeaturedHero ? "lg:col-span-5" : "lg:col-span-6"}>
                    <div className="p-6 rounded-xl bg-[#FAFAFA] border border-neutral-200 relative overflow-hidden font-mono text-xs">
                      {/* Architectural Mockup Header */}
                      <div className="flex items-center justify-between pb-3 border-b border-neutral-200 mb-4">
                        <div className="flex items-center gap-2">
                          {project.id === "caterflow" && <Layers className="w-4 h-4 text-[#EA580C]" />}
                          {project.id === "foresight-iq" && <Sparkles className="w-4 h-4 text-[#EA580C]" />}
                          {project.id === "trace-labs-platform" && <Code2 className="w-4 h-4 text-[#EA580C]" />}
                          <span className="text-neutral-900 font-semibold">{project.title.toLowerCase()}://app</span>
                        </div>
                        <span className="text-[10px] text-[#C2410C] bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider">
                          READY
                        </span>
                      </div>

                      {/* Mockup Body Content */}
                      {project.id === "caterflow" && (
                        <div className="space-y-3">
                          <div className="p-3 rounded bg-white border border-neutral-200">
                            <div className="text-neutral-500 text-[10px]">ORDER ORCHESTRATION</div>
                            <div className="text-neutral-900 font-bold text-sm">Real-time Kitchen Dispatch</div>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-[10px]">
                            <div className="p-2.5 rounded bg-orange-50/70 border border-orange-200">
                              <span className="text-neutral-500 block">MENU TIERS</span>
                              <span className="text-[#EA580C] font-bold">Dynamic Pricing</span>
                            </div>
                            <div className="p-2.5 rounded bg-white border border-neutral-200">
                              <span className="text-neutral-500 block">STACK</span>
                              <span className="text-neutral-900 font-bold">Laravel + Alpine</span>
                            </div>
                          </div>
                          <div className="p-2.5 rounded bg-white border border-neutral-200 flex items-center justify-between text-[11px]">
                            <span className="text-neutral-500">DEMO URL</span>
                            <span className="text-[#EA580C] font-medium">caterflow-chi.vercel.app</span>
                          </div>
                        </div>
                      )}

                      {project.id === "foresight-iq" && (
                        <div className="space-y-3">
                          <div className="p-3 rounded bg-white border border-neutral-200">
                            <div className="text-neutral-500 text-[10px]">TIME-SERIES INFERENCE</div>
                            <div className="text-[#EA580C] font-bold text-sm">Model Comparison &amp; Ranges</div>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-[10px]">
                            <div className="p-2.5 rounded bg-white border border-neutral-200">
                              <span className="text-neutral-500 block">INTERVAL</span>
                              <span className="text-neutral-900 font-bold">95% Confidence</span>
                            </div>
                            <div className="p-2.5 rounded bg-orange-50/70 border border-orange-200">
                              <span className="text-neutral-500 block">ENGINE</span>
                              <span className="text-[#EA580C] font-bold">FastAPI + Scikit</span>
                            </div>
                          </div>
                          <div className="p-2.5 rounded bg-white border border-neutral-200 flex items-center justify-between text-[11px]">
                            <span className="text-neutral-500">STATUS</span>
                            <span className="text-neutral-900 font-bold">In-House Prototype</span>
                          </div>
                        </div>
                      )}

                      {project.id === "trace-labs-platform" && (
                        <div className="space-y-3">
                          <div className="p-3 rounded bg-white border border-neutral-200">
                            <div className="text-neutral-500 text-[10px]">CORE PLATFORM</div>
                            <div className="text-[#EA580C] font-bold text-sm">Next.js 16 + Lenis + GSAP</div>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-[10px]">
                            <div className="p-2.5 rounded bg-white border border-neutral-200">
                              <span className="text-neutral-500 block">TYPE SAFETY</span>
                              <span className="text-neutral-900 font-bold">Zod + Strict TS</span>
                            </div>
                            <div className="p-2.5 rounded bg-orange-50/70 border border-orange-200">
                              <span className="text-neutral-500 block">DISPATCH</span>
                              <span className="text-[#EA580C] font-bold">Resend Relay</span>
                            </div>
                          </div>
                          <div className="p-2.5 rounded bg-white border border-neutral-200 flex items-center justify-between text-[11px]">
                            <span className="text-neutral-500">DEPLOYMENT</span>
                            <span className="text-neutral-900 font-bold">Vercel Edge</span>
                          </div>
                        </div>
                      )}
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
