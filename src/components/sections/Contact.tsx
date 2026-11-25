"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Send, CheckCircle2, AlertCircle, Loader2, Mail, MessageSquare, Clock } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { contactFormSchema, ContactFormData } from "@/types";
import { SERVICES, SITE_CONFIG } from "@/lib/constants";

export function Contact() {
  const [submissionStatus, setSubmissionStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [statusMessage, setStatusMessage] = useState<string>("");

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
      id="contact"
      aria-label="Contact Section"
      className="py-24 bg-[#080F1F] relative overflow-hidden"
    >
      {/* Background glow effects */}
      <div className="absolute top-1/3 right-1/4 w-[500px] h-[500px] bg-[#2563EB]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-80 h-80 bg-[#60A5FA]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <SectionHeading
          badge="Direct Engagement"
          title="Have an Idea? Let's Build It."
          subtitle="Tell us about your project requirements, timeline, or business challenge. We typically respond within 24 hours with an initial technical assessment."
        />

        <div className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Direct Inquiries & Commitments */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-7 sm:p-8 rounded-2xl bg-[#0C172E] border border-white/10 space-y-6">
              <h3 className="text-xl font-bold text-[#F8FAFC] font-[family-name:var(--font-space-grotesk)]">
                What to Expect When You Inquire
              </h3>

              <div className="space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="p-2 rounded-lg bg-[#101C32] text-[#60A5FA] shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">
                      24-Hour Technical Assessment
                    </h4>
                    <p className="text-xs sm:text-sm text-[#94A3B8] mt-0.5 leading-relaxed">
                      Your inquiry is reviewed directly by a lead engineer, not an outsourced SDR. We evaluate architectural feasibility upfront.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-2 rounded-lg bg-[#101C32] text-[#60A5FA] shrink-0">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">
                      Clear Scope & Milestone Estimate
                    </h4>
                    <p className="text-xs sm:text-sm text-[#94A3B8] mt-0.5 leading-relaxed">
                      We outline realistic phase deliverables, recommended technology options, and structured sprint estimates.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-2 rounded-lg bg-[#101C32] text-[#60A5FA] shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">
                      No High-Pressure Sales Calls
                    </h4>
                    <p className="text-xs sm:text-sm text-[#94A3B8] mt-0.5 leading-relaxed">
                      We let our technical demonstrations, repositories, and verified engineering speak for themselves.
                    </p>
                  </div>
                </div>
              </div>

              {/* Direct Email fallback */}
              <div className="pt-6 border-t border-white/10">
                <p className="text-xs text-[#94A3B8] uppercase tracking-wider font-semibold mb-2">
                  Prefer direct email?
                </p>
                <a
                  href={`mailto:${SITE_CONFIG.contactEmail}`}
                  className="text-sm font-semibold text-[#60A5FA] hover:text-white transition-colors flex items-center gap-2"
                >
                  <Mail className="w-4 h-4" />
                  <span>{SITE_CONFIG.contactEmail}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Contact Form */}
          <div className="lg:col-span-7">
            <div className="p-7 sm:p-9 rounded-2xl bg-[#0C172E] border border-white/10 shadow-2xl relative">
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
                    Inquiry Received
                  </h3>
                  <p className="text-sm sm:text-base text-[#94A3B8] max-w-md mx-auto leading-relaxed">
                    {statusMessage}
                  </p>
                  <div className="pt-4">
                    <button
                      onClick={() => setSubmissionStatus("idle")}
                      className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#101C32] hover:bg-[#2563EB] border border-white/10 transition-colors"
                    >
                      Send Another Message
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  noValidate
                  className="space-y-5"
                >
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
                        <p className="text-xs text-rose-200/80 mt-0.5">
                          {statusMessage}
                        </p>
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
                        className="block text-xs font-semibold text-white/90 uppercase tracking-wider mb-2"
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
                        className={`w-full px-4 py-3 rounded-xl bg-[#101C32] border text-white placeholder-[#64748B] text-sm focus:outline-none transition-colors ${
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
                        className="block text-xs font-semibold text-white/90 uppercase tracking-wider mb-2"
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
                        className={`w-full px-4 py-3 rounded-xl bg-[#101C32] border text-white placeholder-[#64748B] text-sm focus:outline-none transition-colors ${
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
                        className="block text-xs font-semibold text-white/90 uppercase tracking-wider mb-2"
                      >
                        Company Name <span className="text-xs text-[#94A3B8] font-normal">(Optional)</span>
                      </label>
                      <input
                        id="companyName"
                        type="text"
                        placeholder="Acme Ventures / Startup"
                        autoComplete="organization"
                        className="w-full px-4 py-3 rounded-xl bg-[#101C32] border border-white/10 focus:border-[#60A5FA] text-white placeholder-[#64748B] text-sm focus:outline-none transition-colors"
                        {...register("companyName")}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="budget"
                        className="block text-xs font-semibold text-white/90 uppercase tracking-wider mb-2"
                      >
                        Project Budget <span className="text-xs text-[#94A3B8] font-normal">(Optional)</span>
                      </label>
                      <select
                        id="budget"
                        className="w-full px-4 py-3 rounded-xl bg-[#101C32] border border-white/10 focus:border-[#60A5FA] text-white text-sm focus:outline-none transition-colors"
                        {...register("budget")}
                      >
                        <option value="">Select an estimated range</option>
                        <option value="Under $5,000">Under $5,000</option>
                        <option value="$5,000 - $15,000">$5,000 – $15,000</option>
                        <option value="$15,000 - $30,000">$15,000 – $30,000</option>
                        <option value="$30,000+">$30,000+</option>
                        <option value="Flexible / Needs Consultation">Flexible / Needs Consultation</option>
                      </select>
                    </div>
                  </div>

                  {/* Service Required */}
                  <div>
                    <label
                      htmlFor="service-select"
                      className="block text-xs font-semibold text-white/90 uppercase tracking-wider mb-2"
                    >
                      Service Required <span className="text-rose-400">*</span>
                    </label>
                    <select
                      id="service-select"
                      aria-invalid={!!errors.service}
                      aria-describedby={errors.service ? "service-error" : undefined}
                      className={`w-full px-4 py-3 rounded-xl bg-[#101C32] border text-white text-sm focus:outline-none transition-colors ${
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
                      className="block text-xs font-semibold text-white/90 uppercase tracking-wider mb-2"
                    >
                      Project Description <span className="text-rose-400">*</span>
                    </label>
                    <textarea
                      id="message"
                      rows={4}
                      placeholder="Describe your current technical bottleneck, system goals, timeline expectations, or desired feature set..."
                      aria-invalid={!!errors.message}
                      aria-describedby={errors.message ? "message-error" : undefined}
                      className={`w-full px-4 py-3 rounded-xl bg-[#101C32] border text-white placeholder-[#64748B] text-sm focus:outline-none transition-colors resize-y ${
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
                    <button
                      type="submit"
                      disabled={submissionStatus === "submitting"}
                      className="w-full inline-flex items-center justify-center gap-2.5 py-4 px-8 rounded-xl text-base font-semibold text-white bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] hover:from-[#3B82F6] hover:to-[#2563EB] disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-[#2563EB]/25 border border-[#60A5FA]/30 hover:border-[#60A5FA] transition-all transform active:scale-[0.99]"
                    >
                      {submissionStatus === "submitting" ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          <span>Dispatching Inquiry...</span>
                        </>
                      ) : (
                        <>
                          <span>Send Project Inquiry</span>
                          <Send className="w-4 h-4" />
                        </>
                      )}
                    </button>
                    <p className="text-center text-xs text-[#94A3B8] mt-3">
                      By submitting, you agree to our privacy standards. No spam, ever.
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
