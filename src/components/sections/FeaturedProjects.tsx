"use client";

import React, { useState } from "react";
import { ExternalLink, Check, Code, Layers, Sparkles } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FEATURED_PROJECTS } from "@/lib/constants";

export function FeaturedProjects() {
  const [activeFilter, setActiveFilter] = useState<string>("all");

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

  const getClassificationBadge = (classification: string) => {
    switch (classification) {
      case "Client Production":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
      case "Internal R&D":
        return "bg-amber-500/10 text-amber-400 border-amber-500/30";
      case "Showcase Platform":
        return "bg-blue-500/10 text-blue-400 border-blue-500/30";
      default:
        return "bg-white/10 text-white border-white/20";
    }
  };

  return (
    <section
      id="projects"
      aria-label="Featured Projects"
      className="py-24 bg-[#080F1F] relative"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Verified Engineering"
          title="Featured Projects & Solutions"
          subtitle="Explore our verified case studies, client production systems, and applied R&D initiatives. Every project reflects our standard of clean, maintainable software."
        />

        {/* Filter Tabs */}
        <div className="flex items-center justify-center gap-2 mt-10 mb-12 flex-wrap">
          {[
            { id: "all", label: "All Projects" },
            { id: "production", label: "Client Production" },
            { id: "rnd", label: "Internal R&D" },
            { id: "showcase", label: "Showcase" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all ${
                activeFilter === tab.id
                  ? "bg-[#2563EB] text-white shadow-lg shadow-[#2563EB]/25"
                  : "bg-[#101C32] text-[#94A3B8] hover:text-white hover:bg-[#1E3156] border border-white/5"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {filteredProjects.map((project) => (
            <article
              key={project.id}
              className="group rounded-2xl bg-[#0C172E] border border-white/10 hover:border-[#60A5FA]/40 overflow-hidden transition-all duration-300 hover:shadow-2xl hover:shadow-[#2563EB]/15 flex flex-col justify-between"
            >
              <div>
                {/* Visual Header / Simulated Screen Preview */}
                <div className="relative h-48 bg-gradient-to-br from-[#101C32] via-[#0C172E] to-[#1E3156] p-5 flex flex-col justify-between border-b border-white/10 overflow-hidden">
                  <div className="flex items-center justify-between gap-2 z-10 flex-wrap">
                    <span
                      className={`text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border whitespace-nowrap shrink-0 ${getClassificationBadge(
                        project.classification
                      )}`}
                    >
                      {project.classification}
                    </span>
                    <span className="text-[10px] sm:text-[11px] font-mono text-[#94A3B8] text-right truncate">
                      {project.category}
                    </span>
                  </div>

                  {/* Graphic abstraction inside preview */}
                  <div className="z-10 mt-auto">
                    <div className="flex items-center gap-2 text-white font-mono text-sm font-bold">
                      {project.id === "caterflow" && <Layers className="w-5 h-5 text-[#60A5FA]" />}
                      {project.id === "foresight-iq" && <Sparkles className="w-5 h-5 text-amber-400" />}
                      {project.id === "trace-labs-platform" && <Code className="w-5 h-5 text-blue-400" />}
                      <span className="font-[family-name:var(--font-space-grotesk)] text-lg">
                        {project.title}
                      </span>
                    </div>
                    <p className="text-xs text-[#94A3B8] mt-0.5 line-clamp-1">
                      {project.subtitle}
                    </p>
                  </div>

                  {/* Background grid accent */}
                  <div className="absolute inset-0 bg-grid-pattern opacity-40 group-hover:opacity-60 transition-opacity pointer-events-none" />
                  <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-[#2563EB]/20 rounded-full blur-xl pointer-events-none" />
                </div>

                {/* Content Body */}
                <div className="p-6 sm:p-7 space-y-4">
                  <p className="text-sm text-[#94A3B8] leading-relaxed">
                    {project.description}
                  </p>

                  {/* Highlights */}
                  <div className="space-y-2 pt-2">
                    <p className="text-xs font-semibold text-white/80 uppercase tracking-wider">
                      Key Highlights
                    </p>
                    <ul className="space-y-1.5 text-xs text-[#94A3B8]">
                      {project.highlights.map((h, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-[#60A5FA] shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Tech Stack Tags */}
                  <div className="pt-4 border-t border-white/5">
                    <div className="flex flex-wrap gap-1.5">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="px-2 py-0.5 rounded text-[11px] font-mono bg-[#101C32] text-[#94A3B8] border border-white/5"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Footer */}
              <div className="p-6 pt-0 mt-4">
                {project.demoUrl ? (
                  <a
                    href={project.demoUrl}
                    target={project.demoUrl.startsWith("http") ? "_blank" : "_self"}
                    rel={project.demoUrl.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold text-white bg-[#101C32] hover:bg-[#2563EB] border border-white/10 hover:border-transparent transition-all shadow-sm"
                  >
                    <span>{project.demoUrl.startsWith("http") ? "Launch Live Demo" : "View Architecture"}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <div className="w-full py-2.5 px-4 rounded-xl text-center text-xs font-medium text-[#94A3B8] bg-[#101C32]/50 border border-white/5">
                    <span>Active In-House Evaluation</span>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
