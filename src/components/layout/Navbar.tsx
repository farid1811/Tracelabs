"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { NAV_LINKS, SITE_CONFIG } from "@/lib/constants";
import { contactHref } from "@/lib/contact";
import { BrandLogo } from "@/components/brand/BrandLogo";

export function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [openMenuPath, setOpenMenuPath] = useState<string | null>(null);
  const mobileMenuOpen = openMenuPath === pathname;
  const wa = contactHref("Halo TRACE Labs, saya ingin diskusi proyek. Kebutuhan saya: ");

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock body scroll and listen for Escape when mobile drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) {
      document.body.style.overflow = "unset";
      return;
    }

    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenuPath(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const isLinkActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href.includes("#")) return false;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      <header
        className={`sticky top-0 left-0 right-0 z-40 transition-all duration-200 border-b ${
          isScrolled
            ? "bg-white/80 backdrop-blur-md border-[#DCE4EE] py-3"
            : "bg-white border-transparent py-3.5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            {/* Desktop Full Logo / Mobile Compact Logo */}
            <Link
              href="/"
              className="rounded-lg p-1 -ml-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16B8D4]"
              aria-label={`${SITE_CONFIG.name} — Beranda`}
            >
              <span className="hidden sm:inline-flex">
                <BrandLogo variant="full" tone="dark" />
              </span>
              <span className="inline-flex sm:hidden">
                <BrandLogo variant="compact" tone="dark" />
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav
              aria-label="Navigasi utama"
              className="hidden md:flex items-center gap-1"
            >
              {NAV_LINKS.map((link) => {
                const active = isLinkActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative px-3.5 py-2 text-sm font-medium rounded-lg transition-colors ${
                      active
                        ? "text-[#101828]"
                        : "text-slate-600 hover:text-[#101828] hover:bg-[#F4F7FB]"
                    }`}
                  >
                    {link.name}
                    {active && (
                      <motion.span
                        layoutId="desktop-nav-indicator"
                        className="absolute left-3.5 right-3.5 bottom-0.5 h-0.5 bg-[#16B8D4] rounded-full"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Desktop Primary CTA */}
            <div className="hidden md:flex items-center gap-3">
              <Link
                href="/login"
                className="text-sm font-medium text-[#334155] hover:text-[#101828] transition-colors"
              >
                Masuk POS
              </Link>
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-[#0F172A] hover:bg-[#0E7490] transition-colors duration-150"
              >
                <span>Diskusi Proyek</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>

            {/* Mobile Menu Toggle */}
            <div className="flex md:hidden items-center gap-2">
              <button
                type="button"
                onClick={() => setOpenMenuPath(mobileMenuOpen ? null : pathname)}
                className="p-2 rounded-lg bg-[#F4F7FB] border border-[#DCE4EE] text-[#101828] hover:border-[#16B8D4] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16B8D4]"
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-navigation"
                aria-label={mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer rendered outside <header> so backdrop-filter does not clip fixed positioning */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 pt-[68px] bg-white z-30 md:hidden flex flex-col"
          >
            <div className="p-6 flex flex-col justify-between h-full max-w-md w-full mx-auto overflow-y-auto">
              <nav aria-label="Navigasi seluler" className="flex flex-col gap-1.5 pt-2">
                {NAV_LINKS.map((link) => {
                  const active = isLinkActive(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setOpenMenuPath(null)}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center justify-between px-4 py-3.5 rounded-lg text-base font-semibold transition-colors border ${
                        active
                          ? "bg-[#F4F7FB] text-[#101828] border-[#16B8D4]"
                          : "bg-white text-slate-700 border-transparent hover:bg-[#F4F7FB] hover:text-[#101828]"
                      }`}
                    >
                      <span>{link.name}</span>
                      <ArrowUpRight
                        className={`w-4 h-4 ${
                          active ? "text-[#0E7490]" : "text-slate-400"
                        }`}
                      />
                    </Link>
                  );
                })}
              </nav>

              <div className="pt-6 mt-6 border-t border-[#DCE4EE] space-y-4">
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpenMenuPath(null)}
                  className="w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-lg text-sm font-semibold text-white bg-[#0F172A] hover:bg-[#0E7490] transition-colors duration-150"
                >
                  <span>Diskusi Proyek</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
                <Link
                  href="/login"
                  onClick={() => setOpenMenuPath(null)}
                  className="w-full flex items-center justify-center py-3.5 px-5 rounded-lg text-sm font-semibold text-[#0F172A] border border-slate-300 hover:border-[#0891B2] transition-colors duration-150"
                >
                  Masuk POS
                </Link>

                <div className="text-center space-y-1">
                  <p className="text-xs text-slate-500">
                    Email langsung
                  </p>
                  <a
                    href={`mailto:${SITE_CONFIG.contactEmail}`}
                    className="text-xs font-mono text-[#0E7490] hover:underline block"
                  >
                    {SITE_CONFIG.contactEmail}
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
