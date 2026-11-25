"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { NAV_LINKS, SITE_CONFIG } from "@/lib/constants";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
  const { scrollTo } = useSmoothScroll();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);

      const sections = ["hero", "services", "about", "projects", "process", "contact"];
      const scrollPos = window.scrollY + 140;

      for (const sectionId of sections) {
        const el = document.getElementById(sectionId);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(sectionId);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Prevent background scroll when mobile drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
  }, [mobileMenuOpen]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    scrollTo(href, { offset: -70, duration: 1.2 });
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        isScrolled
          ? "bg-[#080F1F]/85 backdrop-blur-md border-b border-white/[0.08] shadow-lg shadow-black/30 py-3.5"
          : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Brand Emblem */}
          <Link
            href="#hero"
            onClick={(e) => handleNavClick(e, "#hero")}
            className="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] rounded-lg p-1"
            aria-label={`${SITE_CONFIG.name} Home`}
          >
            <div className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-[#0C172E] border border-white/10 group-hover:border-[#60A5FA]/60 transition-colors">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4 text-[#60A5FA] transform group-hover:scale-105 transition-transform"
              >
                <polygon points="12 2 2 7 12 12 22 7 12 2" />
                <polyline points="2 17 12 22 22 17" />
                <polyline points="2 12 12 17 22 12" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold tracking-tight text-white font-[family-name:var(--font-space-grotesk)] leading-none">
                TRACE<span className="text-[#60A5FA] ml-0.5">Labs</span>
              </span>
              <span className="text-[9px] uppercase tracking-widest text-[#94A3B8] font-mono mt-0.5">
                Digital Engineering
              </span>
            </div>
          </Link>

          {/* Desktop Navigation with Motion layout transitions */}
          <nav
            aria-label="Main Navigation"
            className="hidden md:flex items-center gap-1 bg-[#0C172E]/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10"
          >
            {NAV_LINKS.map((link) => {
              const targetId = link.href.replace("#", "");
              const isActive = activeSection === targetId;

              return (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className={`relative px-3.5 py-1 text-xs uppercase tracking-wider font-mono font-medium transition-colors duration-200 ${
                    isActive ? "text-white" : "text-[#94A3B8] hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="active-nav-pill"
                      className="absolute inset-0 bg-[#2563EB]/30 border border-[#60A5FA]/40 rounded-full -z-10 shadow-sm"
                      transition={{ type: "spring", stiffness: 350, damping: 30 }}
                    />
                  )}
                  {link.name}
                </a>
              );
            })}
          </nav>

          {/* Desktop Right CTA with Motion spring hover */}
          <div className="hidden md:flex items-center gap-3">
            <motion.a
              href="#contact"
              onClick={(e) => handleNavClick(e, "#contact")}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider font-mono text-white bg-[#2563EB] hover:bg-[#1D4ED8] border border-[#60A5FA]/40 transition-colors shadow-sm"
            >
              <span>Get Started</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </motion.a>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 rounded-lg bg-[#0C172E] border border-white/10 text-[#F8FAFC] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#60A5FA]"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer with AnimatePresence */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-navigation"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 top-[60px] bg-[#080F1F]/98 backdrop-blur-2xl z-50 md:hidden flex flex-col border-b border-white/10"
          >
            <div className="p-6 flex flex-col justify-between h-full max-w-sm w-full mx-auto">
              <nav className="flex flex-col gap-2 pt-2">
                {NAV_LINKS.map((link, idx) => (
                  <motion.a
                    key={link.name}
                    href={link.href}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * idx, duration: 0.3 }}
                    onClick={(e) => handleNavClick(e, link.href)}
                    className="flex items-center justify-between p-3.5 rounded-lg text-base font-semibold text-[#F8FAFC] hover:bg-[#0C172E] border border-transparent hover:border-[#60A5FA]/20 transition-all font-[family-name:var(--font-space-grotesk)]"
                  >
                    <span>{link.name}</span>
                    <ArrowUpRight className="w-4 h-4 text-[#60A5FA]" />
                  </motion.a>
                ))}
              </nav>

              <div className="pt-6 border-t border-white/10 space-y-4">
                <motion.a
                  href="#contact"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  onClick={(e) => handleNavClick(e, "#contact")}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-semibold uppercase tracking-wider font-mono text-white bg-[#2563EB] shadow-lg shadow-[#2563EB]/25 border border-[#60A5FA]/40"
                >
                  <span>Start a Project</span>
                  <ArrowUpRight className="w-4 h-4" />
                </motion.a>

                <div className="text-center">
                  <p className="text-xs text-[#94A3B8]">
                    Ready to engineer tangible impact?
                  </p>
                  <a
                    href="mailto:contact@tracelabs.dev"
                    className="text-xs font-mono text-[#60A5FA] hover:underline mt-1 block"
                  >
                    contact@tracelabs.dev
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
