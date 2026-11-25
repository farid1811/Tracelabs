"use client";

import React, { useEffect } from "react";
import { X, ShieldCheck } from "lucide-react";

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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-[#0C172E] border border-[#60A5FA]/20 rounded-2xl p-6 sm:p-8 text-[#F8FAFC] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#2563EB]/10 text-[#60A5FA]">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3
                id="privacy-modal-title"
                className="text-xl font-bold font-[family-name:var(--font-space-grotesk)]"
              >
                Privacy Policy
              </h3>
              <p className="text-xs text-[#94A3B8]">
                Last updated: November 2026
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close privacy policy modal"
            className="p-2 rounded-lg text-[#94A3B8] hover:text-white hover:bg-white/5 transition-colors focus:ring-2 focus:ring-[#60A5FA]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-sm text-[#94A3B8] leading-relaxed">
          <section>
            <h4 className="text-base font-semibold text-white mb-1">
              1. Information We Collect
            </h4>
            <p>
              When you submit an inquiry through our contact form, we collect
              the personal information you provide: your full name, email
              address, company name, service interest, project budget, and
              project description. We do not use persistent tracking cookies or
              sell your personal details.
            </p>
          </section>

          <section>
            <h4 className="text-base font-semibold text-white mb-1">
              2. How We Use Your Information
            </h4>
            <p>
              Your information is exclusively used to evaluate your technical
              project requirements, respond directly to your business inquiries,
              and prepare commercial proposals. We do not subscribe your email
              to unsolicited marketing newsletters without explicit consent.
            </p>
          </section>

          <section>
            <h4 className="text-base font-semibold text-white mb-1">
              3. Data Security & Storage
            </h4>
            <p>
              Inquiries submitted through our forms are processed via secure TLS
              encryption. Messages delivered to our team are held in private,
              access-controlled email infrastructure. We retain client inquiry
              records only as long as necessary to serve your project needs.
            </p>
          </section>

          <section>
            <h4 className="text-base font-semibold text-white mb-1">
              4. Third-Party Services
            </h4>
            <p>
              We utilize reputable cloud service providers including Vercel
              (hosting) and Resend (email relay) to facilitate operational
              communication. These vendors adhere to strict SOC2 and industry
              security standards.
            </p>
          </section>

          <section>
            <h4 className="text-base font-semibold text-white mb-1">
              5. Your Rights & Inquiries
            </h4>
            <p>
              You have the right to request access, correction, or deletion of
              your contact information at any time. For privacy inquiries,
              contact us directly at:{" "}
              <a
                href="mailto:contact@tracelabs.dev"
                className="text-[#60A5FA] underline hover:text-white"
              >
                contact@tracelabs.dev
              </a>
              .
            </p>
          </section>
        </div>

        <div className="mt-8 pt-4 border-t border-white/10 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg text-sm font-medium bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition-colors focus:ring-2 focus:ring-[#60A5FA]"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
}
