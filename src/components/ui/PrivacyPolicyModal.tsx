"use client";

import React, { useEffect } from "react";
import { X, ShieldCheck } from "lucide-react";
import { SITE_CONFIG } from "@/lib/constants";

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PrivacyPolicyModal({ isOpen, onClose }: PrivacyPolicyModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#101828]/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-white border border-[#DCE4EE] rounded-2xl p-6 sm:p-8 text-[#101828] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#DCE4EE] pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#E6F8FB] text-[#0E7490] border border-[#16B8D4]/30">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3
                id="privacy-modal-title"
                className="text-xl font-bold font-[family-name:var(--font-heading)] text-[#101828]"
              >
                Privacy Policy
              </h3>
              <p className="text-xs text-slate-500">
                Last updated: November 2026
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close privacy policy modal"
            className="p-2 rounded-lg text-slate-500 hover:text-[#101828] hover:bg-[#F4F7FB] transition-colors focus-visible:ring-2 focus-visible:ring-[#16B8D4]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
          <section>
            <h4 className="text-base font-semibold text-[#101828] mb-1">
              1. Information We Collect
            </h4>
            <p>
              When you submit an inquiry on the {SITE_CONFIG.name} website, we collect only the information you provide in the form: your name, email address, company or organization name, service of interest, optional budget range and timeline, and your project description. We do not use invasive tracking cookies or sell personal data.
            </p>
          </section>

          <section>
            <h4 className="text-base font-semibold text-[#101828] mb-1">
              2. How We Use Your Information
            </h4>
            <p>
              Your details are used solely to review your inquiry, respond to your request, and prepare an initial technical or operational consultation. We do not subscribe you to marketing lists without explicit permission.
            </p>
          </section>

          <section>
            <h4 className="text-base font-semibold text-[#101828] mb-1">
              3. Data Security &amp; Retention
            </h4>
            <p>
              Submissions are transmitted over encrypted HTTPS connections and handled privately. We retain inquiry records only as long as reasonably necessary to respond or collaborate with your organization.
            </p>
          </section>

          <section>
            <h4 className="text-base font-semibold text-[#101828] mb-1">
              4. Infrastructure Providers
            </h4>
            <p>
              This website is hosted on Vercel and uses Resend (when email relay is active) to deliver inquiry notifications. Both providers maintain standard industry security controls.
            </p>
          </section>

          <section>
            <h4 className="text-base font-semibold text-[#101828] mb-1">
              5. Your Rights &amp; Contact
            </h4>
            <p>
              You may request access to, correction of, or deletion of your inquiry details at any time by writing to{" "}
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="text-[#0E7490] underline hover:text-[#101828]"
              >
                {SITE_CONFIG.contactEmail}
              </a>
              .
            </p>
          </section>
        </div>

        <div className="mt-8 pt-4 border-t border-[#DCE4EE] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#101828] text-[#F4F7FB] hover:bg-[#182B49] transition-colors focus-visible:ring-2 focus-visible:ring-[#16B8D4]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
