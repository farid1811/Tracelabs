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
            "Thank you! Your project details have been successfully received. We will respond within 24 hours."
        );
        reset();
      } else {
        setSubmissionStatus("error");
        setStatusMessage(
          result.message || "Failed to submit inquiry. Please try again or email us directly."
        );
      }
    } catch {
      setSubmissionStatus("error");
      setStatusMessage(
        "A network error occurred. Please verify your connection or email us directly at contact@tracelabs.dev."
      );
    }
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-label="Direct Technical Engagement"
      className="py-28 bg-[#080F1F] relative"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Display Header */}
        <div ref={headingRef} className="max-w-3xl mb-16">
          <div className="font-mono text-xs text-[#60A5FA] uppercase tracking-widest mb-3 flex items-center gap-2">
            <span>07 // ENGAGEMENT</span>
            <span className="h-px w-8 bg-[#60A5FA]/30" />
            <span>TECHNICAL PROPOSAL</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white font-[family-name:var(--font-space-grotesk)] tracking-tight leading-tight">
            Have an Idea? Let&apos;s Engineer It.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#94A3B8] leading-relaxed">
            Outline your system requirements, technical bottleneck, or commercial timeline. Our lead architects will prepare a preliminary feasibility assessment within 24 hours.
          </p>
        </div>

        {/* Asymmetric Form & Briefing Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Direct Inquiries & Commitments */}
          <div ref={leftColRef} className="lg:col-span-5 space-y-6">
            <div className="studio-surface rounded-2xl p-7 sm:p-8 space-y-6">
              <h3 className="text-xl font-bold text-white font-[family-name:var(--font-space-grotesk)]">
                Direct Engineering Engagement
              </h3>

              <div className="space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="p-2 rounded-lg bg-[#080F1F] text-[#60A5FA] shrink-0 mt-0.5 border border-white/[0.06]">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">
                      24-Hour SLA Assessment
                    </h4>
                    <p className="text-xs sm:text-sm text-[#94A3B8] mt-0.5 leading-relaxed">
                      Every project submission is reviewed directly by a lead engineer, evaluating architecture and scope viability upfront.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-2 rounded-lg bg-[#080F1F] text-[#60A5FA] shrink-0 mt-0.5 border border-white/[0.06]">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">
                      Transparent Milestone Mapping
                    </h4>
                    <p className="text-xs sm:text-sm text-[#94A3B8] mt-0.5 leading-relaxed">
                      We outline realistic phase deliverables, recommended technology stacks, and structured sprint budgets.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-2 rounded-lg bg-[#080F1F] text-[#60A5FA] shrink-0 mt-0.5 border border-white/[0.06]">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">
                      Strict NDA & Privacy Standard
                    </h4>
                    <p className="text-xs sm:text-sm text-[#94A3B8] mt-0.5 leading-relaxed">
                      Your proprietary requirements, IP, and data models remain confidential and protected at all times.
                    </p>
                  </div>
                </div>
              </div>

              {/* Direct Mailbox */}
              <div className="pt-6 border-t border-white/[0.08] space-y-2">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
                  Direct Inquiries
                </div>
                <a
                  href={`mailto:${SITE_CONFIG.contactEmail}`}
                  className="font-mono text-sm font-semibold text-[#60A5FA] hover:text-white transition-colors flex items-center gap-2"
                >
                  <Mail className="w-4 h-4" />
                  <span>{SITE_CONFIG.contactEmail}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Architectural Intake Form */}
          <div ref={formBoxRef} className="lg:col-span-7">
            <div className="studio-surface rounded-2xl p-7 sm:p-9">
              {submissionStatus === "success" ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="py-12 px-4 text-center space-y-5 animate-in fade-in zoom-in-95 duration-300"
                >
                  <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-white font-[family-name:var(--font-space-grotesk)]">
                    Inquiry Logged
                  </h3>
                  <p className="text-sm sm:text-base text-[#94A3B8] max-w-md mx-auto leading-relaxed">
                    {statusMessage}
                  </p>
                  <div className="pt-4">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSubmissionStatus("idle")}
                      className="px-6 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider font-mono text-white bg-[#080F1F] hover:bg-[#2563EB] border border-white/10 transition-colors"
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
                      className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3 text-rose-300 text-sm"
                    >
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-400" />
                      <div>
                        <p className="font-semibold">Unable to dispatch inquiry</p>
                        <p className="text-xs text-rose-200/80 mt-0.5">{statusMessage}</p>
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
                        className="block text-xs font-mono uppercase tracking-wider text-white/90 mb-2"
                      >
                        Full Name <span className="text-rose-400">*</span>
                      </label>
                      <input
                        id="fullName"
                        type="text"
                        placeholder="Alex Morgan"
                        autoComplete="name"
                        aria-invalid={!!errors.fullName}
                        aria-describedby={errors.fullName ? "fullName-error" : undefined}
                        className={`w-full px-4 py-3 rounded-lg bg-[#080F1F] border text-white placeholder-[#64748B] text-sm focus:outline-none transition-colors ${
                          errors.fullName
                            ? "border-rose-500 focus:border-rose-400"
                            : "border-white/10 focus:border-[#60A5FA]"
                        }`}
                        {...register("fullName")}
                      />
                      {errors.fullName && (
                        <p id="fullName-error" className="mt-1.5 text-xs text-rose-400">
                          {errors.fullName.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="email"
                        className="block text-xs font-mono uppercase tracking-wider text-white/90 mb-2"
                      >
                        Email Address <span className="text-rose-400">*</span>
                      </label>
                      <input
                        id="email"
                        type="email"
                        placeholder="alex@company.com"
                        autoComplete="email"
                        aria-invalid={!!errors.email}
                        aria-describedby={errors.email ? "email-error" : undefined}
                        className={`w-full px-4 py-3 rounded-lg bg-[#080F1F] border text-white placeholder-[#64748B] text-sm focus:outline-none transition-colors ${
                          errors.email
                            ? "border-rose-500 focus:border-rose-400"
                            : "border-white/10 focus:border-[#60A5FA]"
                        }`}
                        {...register("email")}
                      />
                      {errors.email && (
                        <p id="email-error" className="mt-1.5 text-xs text-rose-400">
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
                        className="block text-xs font-mono uppercase tracking-wider text-white/90 mb-2"
                      >
                        Company Name{" "}
                        <span className="text-[10px] text-[#94A3B8] font-normal">(Optional)</span>
                      </label>
                      <input
                        id="companyName"
                        type="text"
                        placeholder="Acme Ventures / Startup"
                        autoComplete="organization"
                        className="w-full px-4 py-3 rounded-lg bg-[#080F1F] border border-white/10 focus:border-[#60A5FA] text-white placeholder-[#64748B] text-sm focus:outline-none transition-colors"
                        {...register("companyName")}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="budget"
                        className="block text-xs font-mono uppercase tracking-wider text-white/90 mb-2"
                      >
                        Project Budget{" "}
                        <span className="text-[10px] text-[#94A3B8] font-normal">(Optional)</span>
                      </label>
                      <select
                        id="budget"
                        className="w-full px-4 py-3 rounded-lg bg-[#080F1F] border border-white/10 focus:border-[#60A5FA] text-white text-sm focus:outline-none transition-colors font-mono"
                        {...register("budget")}
                      >
                        <option value="">Select an estimated range</option>
                        <option value="Under $5,000">Under $5,000</option>
                        <option value="$5,000 - $15,000">$5,000 – $15,000</option>
                        <option value="$15,000 - $30,000">$15,000 – $30,000</option>
                        <option value="$30,000+">$30,000+</option>
                        <option value="Flexible / Needs Consultation">
                          Flexible / Needs Consultation
                        </option>
                      </select>
                    </div>
                  </div>

                  {/* Service Required */}
                  <div>
                    <label
                      htmlFor="service-select"
                      className="block text-xs font-mono uppercase tracking-wider text-white/90 mb-2"
                    >
                      Service Required <span className="text-rose-400">*</span>
                    </label>
                    <select
                      id="service-select"
                      aria-invalid={!!errors.service}
                      aria-describedby={errors.service ? "service-error" : undefined}
                      className={`w-full px-4 py-3 rounded-lg bg-[#080F1F] border text-white text-sm focus:outline-none transition-colors font-mono ${
                        errors.service
                          ? "border-rose-500 focus:border-rose-400"
                          : "border-white/10 focus:border-[#60A5FA]"
                      }`}
                      {...register("service")}
                    >
                      <option value="">Select the primary service required</option>
                      {SERVICES.map((s) => (
                        <option key={s.id} value={s.title}>
                          {s.title}
                        </option>
                      ))}
                      <option value="General Technical Consultation">
                        General Technical Consultation / Architecture Review
                      </option>
                    </select>
                    {errors.service && (
                      <p id="service-error" className="mt-1.5 text-xs text-rose-400">
                        {errors.service.message}
                      </p>
                    )}
                  </div>

                  {/* Project Description */}
                  <div>
                    <label
                      htmlFor="message"
                      className="block text-xs font-mono uppercase tracking-wider text-white/90 mb-2"
                    >
                      Project Description <span className="text-rose-400">*</span>
                    </label>
                    <textarea
                      id="message"
                      rows={4}
                      placeholder="Describe your current technical bottleneck, system goals, timeline expectations, or desired feature set..."
                      aria-invalid={!!errors.message}
                      aria-describedby={errors.message ? "message-error" : undefined}
                      className={`w-full px-4 py-3 rounded-lg bg-[#080F1F] border text-white placeholder-[#64748B] text-sm focus:outline-none transition-colors resize-y ${
                        errors.message
                          ? "border-rose-500 focus:border-rose-400"
                          : "border-white/10 focus:border-[#60A5FA]"
                      }`}
                      {...register("message")}
                    />
                    {errors.message && (
                      <p id="message-error" className="mt-1.5 text-xs text-rose-400">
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
                      className="w-full inline-flex items-center justify-center gap-2.5 py-4 px-8 rounded-xl text-xs font-semibold uppercase tracking-wider font-mono text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-[#2563EB]/20 border border-[#60A5FA]/40 transition-colors"
                    >
                      {submissionStatus === "submitting" ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Dispatching Inquiry...</span>
                        </>
                      ) : (
                        <>
                          <span>Submit Project Inquiry</span>
                          <Send className="w-3.5 h-3.5" />
                        </>
                      )}
                    </motion.button>
                    <p className="text-center font-mono text-[10px] text-[#94A3B8] mt-3">
                      TRACE LABS VERIFIED PIPELINE · ZERO SPAM GUARANTEE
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
