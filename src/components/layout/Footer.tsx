"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUp, Mail, ArrowUpRight } from "lucide-react";
import { SITE_CONFIG, NAV_LINKS, SERVICE_CATEGORIES } from "@/lib/constants";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { PrivacyPolicyModal } from "@/components/ui/PrivacyPolicyModal";

export function Footer() {
  const [privacyOpen, setPrivacyOpen] = useState(false);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="bg-[#101828] text-slate-300 border-t border-white/10 pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 border-b border-white/10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <Link
              href="/"
              className="inline-flex rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16B8D4]"
              aria-label={`${SITE_CONFIG.name} — Beranda`}
            >
              <BrandLogo variant="full" tone="light" />
            </Link>

            <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
              Studio rekayasa perangkat lunak yang membangun sistem web, analitik data, otomasi proses, dan produk SaaS untuk bisnis.
            </p>

            <p className="text-xs font-mono text-[#16B8D4]">
              Pahami masalahnya. Rancang solusinya. Ukur dampaknya.
            </p>
          </div>

          {/* Navigation Column */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F4F7FB]">
              Navigasi
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[...NAV_LINKS, { name: "Solusi", href: "/solutions" }].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-slate-300 hover:text-[#16B8D4] transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services Column */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F4F7FB]">
              Layanan
            </h3>
            <ul className="space-y-2.5 text-sm">
              {SERVICE_CATEGORIES.map((service) => (
                <li key={service.id}>
                  <Link
                    href={`/services/${service.slug}`}
                    className="text-slate-300 hover:text-[#16B8D4] transition-colors"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Column */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F4F7FB]">
              Hubungi Kami
            </h3>
            <div className="space-y-3 text-sm">
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="flex items-center gap-2 text-[#16B8D4] hover:text-cyan-300 font-medium transition-colors"
              >
                <Mail className="w-4 h-4 shrink-0" />
                <span>{SITE_CONFIG.contactEmail}</span>
              </a>
              <p className="text-xs text-slate-400 leading-relaxed">
                Ceritakan masalah operasional atau kebutuhan teknis Anda untuk memulai diskusi awal.
              </p>
              <div className="pt-1">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#101828] bg-[#16B8D4] hover:bg-[#0E9EB8] px-4 py-2.5 rounded-lg transition-colors"
                >
                  <span>Diskusi Proyek</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p className="text-center sm:text-left">
            &copy; 2026 {SITE_CONFIG.legalName}. Hak cipta dilindungi.
          </p>

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setPrivacyOpen(true)}
              className="hover:text-[#16B8D4] transition-colors underline-offset-4 hover:underline"
            >
              Kebijakan Privasi
            </button>
            <span className="text-slate-600" aria-hidden="true">
              &bull;
            </span>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 hover:text-[#16B8D4] transition-colors"
              aria-label="Kembali ke atas"
            >
              <span>Kembali ke atas</span>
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
