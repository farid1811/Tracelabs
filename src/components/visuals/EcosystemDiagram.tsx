"use client";

import React, { useState } from "react";
import { Code2, BarChart3, Bot, Workflow, ArrowRight, CheckCircle2 } from "lucide-react";

type DomainKey = "software" | "data" | "ai" | "automation";

interface EcosystemDomain {
  key: DomainKey;
  label: string;
  input: string;
  engine: string;
  output: string;
  summary: string;
}

const ECOSYSTEM_DOMAINS: EcosystemDomain[] = [
  {
    key: "software",
    label: "Software & Web",
    input: "Manual intake & disconnected spreadsheets",
    engine: "Custom Web Portal & Structured APIs",
    output: "Unified Operations System",
    summary: "Centralized web applications, role permissions, and clean API integrations.",
  },
  {
    key: "data",
    label: "Data & BI",
    input: "Fragmented sales & financial exports",
    engine: "Cleaning Pipeline & KPI Analytics",
    output: "Executive Decision Visibility",
    summary: "Standardized metrics, interactive dashboards, and scheduled reporting.",
  },
  {
    key: "ai",
    label: "AI Solutions",
    input: "Repetitive lookup & unstructured PDFs",
    engine: "Grounded RAG & Document Extraction",
    output: "Human-Verified Assistance",
    summary: "Knowledge assistants and document triage built with validation guardrails.",
  },
  {
    key: "automation",
    label: "Automation",
    input: "Copy-pasting across chat, sheets & CRM",
    engine: "n8n & Event-Driven Orchestration",
    output: "Reliable Cross-Tool Sync",
    summary: "Automated workflows connecting WhatsApp, Google Workspace, and core apps.",
  },
];

const ICON_MAP: Record<DomainKey, React.ReactNode> = {
  software: <Code2 className="w-4 h-4" />,
  data: <BarChart3 className="w-4 h-4" />,
  ai: <Bot className="w-4 h-4" />,
  automation: <Workflow className="w-4 h-4" />,
};

export function EcosystemDiagram() {
  const [activeKey, setActiveKey] = useState<DomainKey>("software");
  const active =
    ECOSYSTEM_DOMAINS.find((d) => d.key === activeKey) ?? ECOSYSTEM_DOMAINS[0];

  return (
    <div
      className="rounded-2xl bg-[#182B49] border border-white/12 p-5 sm:p-6 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.65)]"
      aria-label="TRACE Labs Integrated Digital Ecosystem Diagram"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#16B8D4]">
            System Architecture Overview
          </p>
          <p className="text-sm font-semibold text-[#F4F7FB] mt-0.5">
            Integrated Business Technology Ecosystem
          </p>
        </div>
        <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#101828] border border-white/10 text-[11px] font-mono text-slate-300">
          <span className="w-1.5 h-1.5 rounded-full bg-[#16B8D4]" />
          Modular Architecture
        </span>
      </div>

      {/* Capability Switcher */}
      <div
        role="tablist"
        aria-label="Solution layers"
        className="grid grid-cols-2 gap-2 pt-4"
      >
        {ECOSYSTEM_DOMAINS.map((domain) => {
          const isSelected = domain.key === activeKey;
          return (
            <button
              key={domain.key}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveKey(domain.key)}
              className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium border transition-colors ${
                isSelected
                  ? "bg-[#16B8D4] text-[#101828] border-[#16B8D4] font-semibold"
                  : "bg-[#101828]/70 text-slate-300 border-white/10 hover:border-[#16B8D4]/45 hover:text-[#F4F7FB]"
              }`}
            >
              {ICON_MAP[domain.key]}
              <span className="truncate">{domain.label}</span>
            </button>
          );
        })}
      </div>

      {/* Connected Flow Schematic */}
      <div className="mt-5 space-y-3">
        {/* Three-Stage System Flow */}
        <div className="grid grid-cols-1 gap-2.5">
          {/* Stage 1: Business Challenge */}
          <div className="p-3.5 rounded-xl bg-[#101828] border border-white/10 flex items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                01 &middot; Operational Input
              </span>
              <span className="text-sm font-medium text-[#F4F7FB] mt-0.5 block">
                {active.input}
              </span>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 shrink-0 rotate-90 sm:rotate-0" />
          </div>

          {/* Stage 2: Engineered Layer */}
          <div className="p-3.5 rounded-xl bg-[#101828] border border-[#16B8D4]/45 flex items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#16B8D4] block">
                02 &middot; Engineered Solution
              </span>
              <span className="text-sm font-semibold text-[#F4F7FB] mt-0.5 block">
                {active.engine}
              </span>
            </div>
            <ArrowRight className="w-4 h-4 text-[#16B8D4] shrink-0 rotate-90 sm:rotate-0" />
          </div>

          {/* Stage 3: Measurable Outcome */}
          <div className="p-3.5 rounded-xl bg-[#101828] border border-white/10 flex items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                03 &middot; Operational Impact
              </span>
              <span className="text-sm font-medium text-[#F4F7FB] mt-0.5 block">
                {active.output}
              </span>
            </div>
            <CheckCircle2 className="w-4 h-4 text-[#16B8D4] shrink-0" />
          </div>
        </div>

        {/* Summary Footer */}
        <div className="pt-2 border-t border-white/10 flex items-start justify-between gap-3">
          <p className="text-xs text-slate-300 leading-relaxed">{active.summary}</p>
        </div>
      </div>

      {/* Connected Disciplines Bar */}
      <div className="mt-4 pt-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
        <span>Problem-First Architecture</span>
        <span className="text-[#16B8D4]">Software &middot; Data &middot; AI &middot; Automation</span>
      </div>
    </div>
  );
}
