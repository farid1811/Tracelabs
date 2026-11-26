"use client";

import React, { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Send, CheckCircle2, AlertCircle, Loader2, Mail, Clock, MessageSquare, ShieldCheck } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { contactFormSchema, ContactFormData } from "@/types";
import { SERVICES, SITE_CONFIG } from "@/lib/constants";

export function Contact() {
  const [submissionStatus, setSubmissionStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [statusMessage, setStatusMessage] = useState<string>("");

  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const formBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        headingRef.current,
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: headingRef.current,
            start: "top 85%",
          },
        }
      );

      gsap.fromTo(
        [leftColRef.current, formBoxRef.current],
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.15,
          ease: "power2.out",
          scrollTrigger: {
            trigger: formBoxRef.current,
            start: "top 80%",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      fullName: "",
      email: "",
      companyName: "",
      service: "",
      budget: "",
      message: "",
      websiteUrl: "",
    },
  });

  const onSubmit = async (data: ContactFormData) => {
    setSubmissionStatus("submitting");
    setStatusMessage("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setSubmissionStatus("success");
        setStatusMessage(
          result.message ||
            "Thanks for reaching out! We got your message and will reply within 24 hours."
        );
        reset();
      } else {
        setSubmissionStatus("error");
        setStatusMessage(
          result.message || "We couldn't send your message right now. Please try again or email us directly."
        );
      }
    } catch {
      setSubmissionStatus("error");
      setStatusMessage(
        "A network error came up. Check your connection or email us directly at contact@tracelabs.dev."
      );
    }
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-label="Direct Technical Engagement"
      className="py-28 bg-[#FAFAFA] relative"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Display Header */}
        <div ref={headingRef} className="max-w-3xl mb-16">
          <div className="font-mono text-xs text-[#EA580C] font-semibold uppercase tracking-widest mb-3 flex items-center gap-2">
            <span>07 // CONTACT</span>
            <span className="h-px w-8 bg-orange-300" />
            <span>START A CONVERSATION</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-neutral-900 font-[family-name:var(--font-space-grotesk)] tracking-tight leading-tight">
            Have something in mind? We&apos;d love to hear about it.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-neutral-600 leading-relaxed">
            Tell us a bit about what you&apos;re building or trying to fix. We&apos;ll read through it and reply within 24 hours with honest thoughts and next steps.
          </p>
        </div>

        {/* Asymmetric Form & Briefing Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Direct Inquiries & Commitments */}
          <div ref={leftColRef} className="lg:col-span-5 space-y-6">
            <div className="studio-surface rounded-2xl p-7 sm:p-8 space-y-6">
              <h3 className="text-xl font-bold text-neutral-900 font-[family-name:var(--font-space-grotesk)]">
                What happens next
              </h3>

              <div className="space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="p-2 rounded-lg bg-orange-50 text-[#EA580C] shrink-0 mt-0.5 border border-orange-200">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-neutral-900">
                      A reply within 24 hours
                    </h4>
                    <p className="text-xs sm:text-sm text-neutral-600 mt-0.5 leading-relaxed">
                      A real engineer reads your note and gets back to you within one business day, not a canned template.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-2 rounded-lg bg-orange-50 text-[#EA580C] shrink-0 mt-0.5 border border-orange-200">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-neutral-900">
                      A clear plan and estimate
                    </h4>
                    <p className="text-xs sm:text-sm text-neutral-600 mt-0.5 leading-relaxed">
                      We share realistic milestones, suggested tools, and a straightforward cost range.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-2 rounded-lg bg-orange-50 text-[#EA580C] shrink-0 mt-0.5 border border-orange-200">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-neutral-900">
                      Your details stay private
                    </h4>
                    <p className="text-xs sm:text-sm text-neutral-600 mt-0.5 leading-relaxed">
                      Everything you share about your product, business, or data stays strictly confidential.
                    </p>
                  </div>
                </div>
              </div>

              {/* Direct Mailbox */}
              <div className="pt-6 border-t border-neutral-200 space-y-2">
                <div className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                  Or email us directly
                </div>
                <a
                  href={`mailto:${SITE_CONFIG.contactEmail}`}
                  className="font-mono text-sm font-semibold text-[#EA580C] hover:text-[#C2410C] transition-colors flex items-center gap-2"
                >
                  <Mail className="w-4 h-4" />
                  <span>{SITE_CONFIG.contactEmail}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Clean Intake Form */}
          <div ref={formBoxRef} className="lg:col-span-7">
            <div className="studio-surface rounded-2xl p-7 sm:p-9">
              {submissionStatus === "success" ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="py-12 px-4 text-center space-y-5 animate-in fade-in zoom-in-95 duration-300"
                >
                  <div className="w-16 h-16 rounded-full bg-orange-50 border border-orange-200 flex items-center justify-center mx-auto text-[#EA580C]">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-neutral-900 font-[family-name:var(--font-space-grotesk)]">
                    Message sent
                  </h3>
                  <p className="text-sm sm:text-base text-neutral-600 max-w-md mx-auto leading-relaxed">
                    {statusMessage}
                  </p>
                  <div className="pt-4">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSubmissionStatus("idle")}
                      className="px-6 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider font-mono text-neutral-900 bg-neutral-100 hover:bg-[#EA580C] hover:text-white border border-neutral-200 transition-colors"
                    >
                      Send Another Message
                    </motion.button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
                  {/* Error Notification Banner */}
                  {submissionStatus === "error" && (
                    <div
                      role="alert"
                      aria-live="assertive"
                      className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3 text-red-700 text-sm"
                    >
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
                      <div>
                        <p className="font-semibold">Couldn&apos;t send your message</p>
                        <p className="text-xs text-red-600 mt-0.5">{statusMessage}</p>
                      </div>
                    </div>
                  )}

                  {/* Honeypot field (hidden from view) */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="websiteUrl">Leave this field blank</label>
                    <input
                      id="websiteUrl"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      {...register("websiteUrl")}
                    />
                  </div>

                  {/* Full Name & Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="fullName"
                        className="block text-xs font-mono uppercase tracking-wider text-neutral-700 font-medium mb-2"
                      >
                        Full Name <span className="text-[#EA580C]">*</span>
                      </label>
                      <input
                        id="fullName"
                        type="text"
                        placeholder="Alex Morgan"
                        autoComplete="name"
                        aria-invalid={!!errors.fullName}
                        aria-describedby={errors.fullName ? "fullName-error" : undefined}
                        className={`w-full px-4 py-3 rounded-lg bg-white border text-neutral-900 placeholder-neutral-400 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/15 transition-colors ${
                          errors.fullName
                            ? "border-red-500 focus:border-red-500"
                            : "border-neutral-200 focus:border-[#EA580C]"
                        }`}
                        {...register("fullName")}
                      />
                      {errors.fullName && (
                        <p id="fullName-error" className="mt-1.5 text-xs text-red-600">
                          {errors.fullName.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="email"
                        className="block text-xs font-mono uppercase tracking-wider text-neutral-700 font-medium mb-2"
                      >
                        Email Address <span className="text-[#EA580C]">*</span>
                      </label>
                      <input
                        id="email"
                        type="email"
                        placeholder="alex@company.com"
                        autoComplete="email"
                        aria-invalid={!!errors.email}
                        aria-describedby={errors.email ? "email-error" : undefined}
                        className={`w-full px-4 py-3 rounded-lg bg-white border text-neutral-900 placeholder-neutral-400 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/15 transition-colors ${
                          errors.email
                            ? "border-red-500 focus:border-red-500"
                            : "border-neutral-200 focus:border-[#EA580C]"
                        }`}
                        {...register("email")}
                      />
                      {errors.email && (
                        <p id="email-error" className="mt-1.5 text-xs text-red-600">
                          {errors.email.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Company Name & Budget */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="companyName"
                        className="block text-xs font-mono uppercase tracking-wider text-neutral-700 font-medium mb-2"
                      >
                        Company Name{" "}
                        <span className="text-[10px] text-neutral-400 font-normal">(Optional)</span>
                      </label>
                      <input
                        id="companyName"
                        type="text"
                        placeholder="Your company or team"
                        autoComplete="organization"
                        className="w-full px-4 py-3 rounded-lg bg-white border border-neutral-200 focus:border-[#EA580C] focus:ring-2 focus:ring-orange-500/15 text-neutral-900 placeholder-neutral-400 text-sm focus:outline-none transition-colors"
                        {...register("companyName")}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="budget"
                        className="block text-xs font-mono uppercase tracking-wider text-neutral-700 font-medium mb-2"
                      >
                        Project Budget{" "}
                        <span className="text-[10px] text-neutral-400 font-normal">(Optional)</span>
                      </label>
                      <select
                        id="budget"
                        className="w-full px-4 py-3 rounded-lg bg-white border border-neutral-200 focus:border-[#EA580C] focus:ring-2 focus:ring-orange-500/15 text-neutral-900 text-sm focus:outline-none transition-colors font-mono"
                        {...register("budget")}
                      >
                        <option value="">Select a rough budget</option>
                        <option value="Under $5,000">Under $5,000</option>
                        <option value="$5,000 - $15,000">$5,000 – $15,000</option>
                        <option value="$15,000 - $30,000">$15,000 – $30,000</option>
                        <option value="$30,000+">$30,000+</option>
                        <option value="Flexible / Needs Consultation">
                          Not sure yet / Let&apos;s discuss
                        </option>
                      </select>
                    </div>
                  </div>

                  {/* Service Required */}
                  <div>
                    <label
                      htmlFor="service-select"
                      className="block text-xs font-mono uppercase tracking-wider text-neutral-700 font-medium mb-2"
                    >
                      What can we help with? <span className="text-[#EA580C]">*</span>
                    </label>
                    <select
                      id="service-select"
                      aria-invalid={!!errors.service}
                      aria-describedby={errors.service ? "service-error" : undefined}
                      className={`w-full px-4 py-3 rounded-lg bg-white border text-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/15 transition-colors font-mono ${
                        errors.service
                          ? "border-red-500 focus:border-red-500"
                          : "border-neutral-200 focus:border-[#EA580C]"
                      }`}
                      {...register("service")}
                    >
                      <option value="">Choose a service</option>
                      {SERVICES.map((s) => (
                        <option key={s.id} value={s.title}>
                          {s.title}
                        </option>
                      ))}
                      <option value="General Advice / Not Sure Yet">
                        General Advice / Not Sure Yet
                      </option>
                    </select>
                    {errors.service && (
                      <p id="service-error" className="mt-1.5 text-xs text-red-600">
                        {errors.service.message}
                      </p>
                    )}
                  </div>

                  {/* Project Description */}
                  <div>
                    <label
                      htmlFor="message"
                      className="block text-xs font-mono uppercase tracking-wider text-neutral-700 font-medium mb-2"
                    >
                      Tell Us About Your Project <span className="text-[#EA580C]">*</span>
                    </label>
                    <textarea
                      id="message"
                      rows={4}
                      placeholder="What are you trying to build, fix, or automate? Any timeline or goals are helpful too."
                      aria-invalid={!!errors.message}
                      aria-describedby={errors.message ? "message-error" : undefined}
                      className={`w-full px-4 py-3 rounded-lg bg-white border text-neutral-900 placeholder-neutral-400 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/15 transition-colors resize-y ${
                        errors.message
                          ? "border-red-500 focus:border-red-500"
                          : "border-neutral-200 focus:border-[#EA580C]"
                      }`}
                      {...register("message")}
                    />
                    {errors.message && (
                      <p id="message-error" className="mt-1.5 text-xs text-red-600">
                        {errors.message.message}
                      </p>
                    )}
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <motion.button
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      type="submit"
                      disabled={submissionStatus === "submitting"}
                      className="w-full inline-flex items-center justify-center gap-2.5 py-4 px-8 rounded-xl text-xs font-semibold uppercase tracking-wider font-mono text-white bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-orange-500/20 transition-colors"
                    >
                      {submissionStatus === "submitting" ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Sending...</span>
                        </>
                      ) : (
                        <>
                          <span>Send Message</span>
                          <Send className="w-3.5 h-3.5" />
                        </>
                      )}
                    </motion.button>
                    <p className="text-center font-mono text-[10px] text-neutral-500 mt-3">
                      DIRECT TO OUR INBOX · NO MAILING LISTS OR SPAM
                    </p>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
