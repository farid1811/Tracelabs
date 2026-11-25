"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUp, ExternalLink, Mail, CheckCircle2 } from "lucide-react";
import { SITE_CONFIG, NAV_LINKS, SERVICES } from "@/lib/constants";
import { PrivacyPolicyModal } from "@/components/ui/PrivacyPolicyModal";

function GithubIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

function LinkedinIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

export function Footer() {
  const [privacyOpen, setPrivacyOpen] = useState(false);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative bg-[#060B17] border-t border-white/10 text-[#94A3B8] pt-16 pb-12 overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-24 bg-gradient-to-b from-[#2563EB]/10 to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8 mb-12">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link
              href="#hero"
              className="inline-flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] rounded-lg"
              aria-label={`${SITE_CONFIG.name} Home`}
            >
              <div className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-[#2563EB] to-[#101C32] border border-[#60A5FA]/40 shadow-inner">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-4 h-4 text-white"
                >
                  <polygon points="12 2 2 7 12 12 22 7 12 2" />
                  <polyline points="2 17 12 22 22 17" />
                  <polyline points="2 12 12 17 22 12" />
                </svg>
              </div>
              <span className="text-xl font-bold tracking-tight text-white font-[family-name:var(--font-space-grotesk)]">
                TRACE<span className="text-[#60A5FA] ml-0.5">Labs</span>
              </span>
            </Link>

            <p className="text-sm text-[#94A3B8] max-w-sm leading-relaxed">
              {SITE_CONFIG.positioning}
            </p>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#101C32] border border-white/10 text-xs text-[#F8FAFC]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Available for global projects & contracts</span>
            </div>

            {/* Social & Direct Links */}
            <div className="flex items-center gap-3 pt-2">
              <a
                href={SITE_CONFIG.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-lg bg-[#101C32] hover:bg-[#1E3156] text-[#94A3B8] hover:text-white transition-colors border border-white/5"
                aria-label="TRACE Labs GitHub Profile"
              >
                <GithubIcon className="w-4 h-4" />
              </a>
              <a
                href={SITE_CONFIG.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-lg bg-[#101C32] hover:bg-[#1E3156] text-[#94A3B8] hover:text-white transition-colors border border-white/5"
                aria-label="TRACE Labs LinkedIn Organization"
              >
                <LinkedinIcon className="w-4 h-4" />
              </a>
              <a
                href={SITE_CONFIG.upworkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-lg bg-[#101C32] hover:bg-[#1E3156] text-[#94A3B8] hover:text-white transition-colors border border-white/5 flex items-center gap-1.5 text-xs font-medium"
                aria-label="TRACE Labs Upwork Agency Profile"
              >
                <span>Upwork</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white tracking-wider uppercase font-[family-name:var(--font-space-grotesk)]">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              {NAV_LINKS.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="hover:text-white transition-colors flex items-center gap-1.5"
                  >
                    <span>{link.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Solutions / Services */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white tracking-wider uppercase font-[family-name:var(--font-space-grotesk)]">
              Core Services
            </h3>
            <ul className="space-y-2.5 text-sm">
              {SERVICES.map((service) => (
                <li key={service.id}>
                  <Link
                    href="#services"
                    className="hover:text-white transition-colors line-clamp-1"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Inquiries */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white tracking-wider uppercase font-[family-name:var(--font-space-grotesk)]">
              Direct Contact
            </h3>
            <div className="space-y-3 text-sm">
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="flex items-center gap-2 text-[#60A5FA] hover:text-white transition-colors"
              >
                <Mail className="w-4 h-4 shrink-0" />
                <span>{SITE_CONFIG.contactEmail}</span>
              </a>
              <p className="text-xs text-[#94A3B8] leading-relaxed">
                Response SLA: Typically within 24 hours on business days with a
                preliminary scope evaluation.
              </p>
              <div className="pt-2">
                <Link
                  href="#contact"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-[#101C32] hover:bg-[#2563EB] px-3 py-2 rounded-lg border border-white/10 transition-colors"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#60A5FA]" />
                  <span>Request Proposal</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 mt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p className="text-[#94A3B8] text-center sm:text-left">
            &copy; 2026 {SITE_CONFIG.legalName}. All rights reserved.
          </p>

          <div className="flex items-center gap-6">
            <button
              onClick={() => setPrivacyOpen(true)}
              className="text-[#94A3B8] hover:text-white transition-colors underline-offset-4 hover:underline"
            >
              Privacy Policy
            </button>
            <span className="text-white/20">•</span>
            <button
              onClick={scrollToTop}
              className="flex items-center gap-1.5 text-[#94A3B8] hover:text-white transition-colors"
              aria-label="Scroll back to top"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <PrivacyPolicyModal
        isOpen={privacyOpen}
        onClose={() => setPrivacyOpen(false)}
      />
    </footer>
  );
}
