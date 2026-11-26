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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-neutral-900/45 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 text-neutral-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-neutral-200 pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-orange-50 text-[#EA580C] border border-orange-200">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3
                id="privacy-modal-title"
                className="text-xl font-bold font-[family-name:var(--font-space-grotesk)] text-neutral-900"
              >
                Privacy Policy
              </h3>
              <p className="text-xs text-neutral-500">
                Last updated: November 2026
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close privacy policy modal"
            className="p-2 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors focus:ring-2 focus:ring-[#EA580C]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-sm text-neutral-600 leading-relaxed">
          <section>
            <h4 className="text-base font-semibold text-neutral-900 mb-1">
              1. Information We Collect
            </h4>
            <p>
              When you fill out our contact form, we only collect what you share
              with us: your name, email address, company name, service choice,
              estimated budget, and project details. We don&apos;t use tracking
              cookies or sell your information.
            </p>
          </section>

          <section>
            <h4 className="text-base font-semibold text-neutral-900 mb-1">
              2. How We Use Your Information
            </h4>
            <p>
              We only use these details to review your project request, reply to
              your message, and put together a scope or estimate if we move
              forward. We never add your email to marketing lists without
              asking.
            </p>
          </section>

          <section>
            <h4 className="text-base font-semibold text-neutral-900 mb-1">
              3. Data Security &amp; Storage
            </h4>
            <p>
              Form submissions are sent over encrypted HTTPS connections and
              stored in our private, access-controlled inbox. We only keep your
              inquiry details for as long as needed to work together or follow
              up on your request.
            </p>
          </section>

          <section>
            <h4 className="text-base font-semibold text-neutral-900 mb-1">
              4. Third-Party Services
            </h4>
            <p>
              We use Vercel to host this site and Resend to deliver contact form
              emails. Both providers follow standard industry security practices.
            </p>
          </section>

          <section>
            <h4 className="text-base font-semibold text-neutral-900 mb-1">
              5. Your Rights &amp; Inquiries
            </h4>
            <p>
              You can ask us to share, update, or delete your contact details at
              any time. Just send an email to{" "}
              <a
                href="mailto:contact@tracelabs.dev"
                className="text-[#EA580C] underline hover:text-[#C2410C]"
              >
                contact@tracelabs.dev
              </a>
              .
            </p>
          </section>
        </div>

        <div className="mt-8 pt-4 border-t border-neutral-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg text-sm font-medium bg-[#EA580C] text-white hover:bg-[#C2410C] transition-colors focus:ring-2 focus:ring-[#EA580C]"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
