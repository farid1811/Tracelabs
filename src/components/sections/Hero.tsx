"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Code2, Database, Bot, Zap, Sparkles } from "lucide-react";
import { SITE_CONFIG } from "@/lib/constants";

export function Hero() {
  return (
    <section
      id="hero"
      aria-label="Hero Section"
      className="relative min-h-[92vh] flex items-center justify-center pt-28 pb-20 overflow-hidden bg-[#080F1F]"
    >
      {/* Background Lighting Effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[360px] sm:w-[900px] sm:h-[480px] bg-gradient-to-tr from-[#2563EB]/20 via-[#60A5FA]/10 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-[#2563EB]/10 to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-grid-pattern opacity-60 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Messaging & CTAs */}
          <div className="lg:col-span-7 text-center lg:text-left space-y-6 sm:space-y-8">
            {/* Tagline / Eyebrow Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#101C32] border border-[#60A5FA]/30 shadow-inner">
              <Sparkles className="w-4 h-4 text-[#60A5FA] animate-pulse" />
              <span className="text-xs sm:text-sm font-medium text-[#F8FAFC]">
                {SITE_CONFIG.tagline}
              </span>
              <span className="hidden sm:inline-block w-1 h-1 rounded-full bg-[#60A5FA]" />
              <span className="hidden sm:inline-block text-xs text-[#94A3B8]">
                Digital Solutions Agency
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-6.5xl font-extrabold tracking-tight text-[#F8FAFC] font-[family-name:var(--font-space-grotesk)] leading-[1.08]">
              Build Smarter.{" "}
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#60A5FA] via-[#3B82F6] to-[#93C5FD]">
                Create Impact.
              </span>{" "}
              Scale Beyond.
            </h1>

            {/* Positioning Description */}
            <p className="text-base sm:text-lg lg:text-xl text-[#94A3B8] max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
              {SITE_CONFIG.positioning}
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <Link
                href="#contact"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl text-base font-semibold text-white bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] hover:from-[#3B82F6] hover:to-[#2563EB] shadow-xl shadow-[#2563EB]/25 border border-[#60A5FA]/30 hover:border-[#60A5FA] transition-all transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>Start a Project</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="#projects"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-xl text-base font-medium text-[#F8FAFC] bg-[#101C32]/80 hover:bg-[#13223E] border border-white/10 hover:border-[#60A5FA]/30 transition-all"
              >
                <span>Explore Our Work</span>
              </Link>
            </div>

            {/* Core Pillars Pills */}
            <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-center lg:justify-start gap-3 sm:gap-4 text-xs font-medium text-[#94A3B8]">
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0C172E] border border-white/5">
                <Code2 className="w-3.5 h-3.5 text-[#60A5FA]" />
                Software Engineering
              </span>
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0C172E] border border-white/5">
                <Database className="w-3.5 h-3.5 text-[#60A5FA]" />
                Data Intelligence
              </span>
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0C172E] border border-white/5">
                <Bot className="w-3.5 h-3.5 text-[#60A5FA]" />
                AI Solutions
              </span>
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0C172E] border border-white/5">
                <Zap className="w-3.5 h-3.5 text-[#60A5FA]" />
                Automation
              </span>
            </div>
          </div>

          {/* Right Column: Abstract Technology Architecture Visual */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            <div className="relative w-full max-w-md lg:max-w-none">
              {/* Decorative Tech Console Card */}
              <div className="relative rounded-2xl bg-[#0C172E]/90 border border-[#60A5FA]/25 shadow-2xl p-5 sm:p-6 backdrop-blur-xl">
                {/* Console Header */}
                <div className="flex items-center justify-between pb-4 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
                    <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
                    <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
                    <span className="ml-2 text-xs font-mono text-[#94A3B8]">
                      tracelabs://runtime.config
                    </span>
                  </div>
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    Live Status: Ready
                  </span>
                </div>

                {/* Architecture Metrics & Nodes */}
                <div className="py-4 space-y-3.5 font-mono text-xs">
                  <div className="p-3 rounded-lg bg-[#101C32] border border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-[#60A5FA] animate-ping" />
                      <span className="text-[#94A3B8]">Pipeline Architecture</span>
                    </div>
                    <span className="text-[#60A5FA] font-semibold">Production Ready</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="p-3 rounded-lg bg-[#101C32] border border-white/5">
                      <p className="text-[11px] text-[#94A3B8]">Stack Latency</p>
                      <p className="text-base font-bold text-white font-[family-name:var(--font-space-grotesk)]">
                        &lt; 120ms
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-[#101C32] border border-white/5">
                      <p className="text-[11px] text-[#94A3B8]">Type Safety</p>
                      <p className="text-base font-bold text-white font-[family-name:var(--font-space-grotesk)]">
                        100% Strict
                      </p>
                    </div>
                  </div>

                  {/* Code Snippet Box */}
                  <div className="p-3.5 rounded-lg bg-[#060B17] border border-white/5 text-[11px] text-[#94A3B8] leading-relaxed">
                    <p className="text-[#60A5FA]">
                      <span className="text-[#94A3B8]">{"// TRACE Labs Core Directive"}</span>
                    </p>
                    <p className="text-[#F8FAFC]">
                      <span className="text-[#3B82F6]">const</span> solution = <span className="text-[#60A5FA]">transform</span>({`{`}
                    </p>
                    <p className="pl-4 text-[#94A3B8]">
                      challenge: <span className="text-emerald-300">&quot;business-critical&quot;</span>,
                    </p>
                    <p className="pl-4 text-[#94A3B8]">
                      delivery: [<span className="text-amber-300">&quot;code&quot;</span>, <span className="text-amber-300">&quot;data&quot;</span>, <span className="text-amber-300">&quot;AI&quot;</span>],
                    </p>
                    <p className="pl-4 text-[#94A3B8]">
                      outcome: <span className="text-emerald-300">&quot;measurable-impact&quot;</span>
                    </p>
                    <p className="text-[#F8FAFC]">{`}`});</p>
                  </div>
                </div>

                {/* Console Footer */}
                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-[#94A3B8]">
                  <span>Focus: Digital Solutions Agency</span>
                  <span className="text-white font-medium">Global Delivery</span>
                </div>
              </div>

              {/* Decorative Accent Glow */}
              <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-[#2563EB]/30 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute -top-4 -left-4 w-32 h-32 bg-[#60A5FA]/20 rounded-full blur-2xl pointer-events-none" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
