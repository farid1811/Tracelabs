"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Mail,
  Copy,
  Check,
  ExternalLink,
  Compass,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { contactFormSchema, ContactFormData } from "@/types";
import {
  CONTACT_BUDGET_OPTIONS,
  CONTACT_SERVICE_OPTIONS,
  CONTACT_TIMELINE_OPTIONS,
  SITE_CONFIG,
} from "@/lib/constants";

type SubmissionState = "idle" | "submitting" | "success" | "fallback" | "error";

export function ContactFormSection() {
  const searchParams = useSearchParams();
  const preselectedService = searchParams.get("service") ?? "";

  const [submissionStatus, setSubmissionStatus] =
    useState<SubmissionState>("idle");
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [submittedPayload, setSubmittedPayload] =
    useState<ContactFormData | null>(null);
  const [copied, setCopied] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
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
      timeline: "",
      message: "",
      websiteUrl: "",
    },
  });

  useEffect(() => {
    if (
      preselectedService &&
      CONTACT_SERVICE_OPTIONS.includes(preselectedService)
    ) {
      setValue("service", preselectedService);
    }
  }, [preselectedService, setValue]);

  const buildInquirySummary = (data: ContactFormData) => {
    return [
      `Name: ${data.fullName}`,
      `Company / Organization: ${data.companyName || "Not provided"}`,
      `Email: ${data.email}`,
      `Service of Interest: ${data.service}`,
      `Budget Range: ${data.budget || "Not specified"}`,
      `Expected Timeline: ${data.timeline || "Not specified"}`,
      "",
      "Project Description:",
      data.message,
    ].join("\n");
  };

  const buildMailtoHref = (data: ContactFormData) => {
    const subject = `[Project Inquiry] ${data.service} — ${data.fullName}`;
    const body = buildInquirySummary(data);
    return `mailto:${SITE_CONFIG.contactEmail}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
  };

  const handleCopySummary = async () => {
    if (!submittedPayload) return;
    try {
      await navigator.clipboard.writeText(buildInquirySummary(submittedPayload));
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  const onSubmit = async (data: ContactFormData) => {
    setSubmissionStatus("submitting");
    setStatusMessage("");
    setSubmittedPayload(data);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (response.ok && result.success && result.delivered) {
        setSubmissionStatus("success");
        setStatusMessage(
          result.message ||
            "Your inquiry has been delivered to TRACE Labs. We will review your details and reply promptly."
        );
        reset();
      } else if (result.isConfigured === false) {
        // Honest fallback when email relay is not configured in this environment
        setSubmissionStatus("fallback");
        setStatusMessage(
          result.message ||
            "Automated email relay is not configured on this deployment yet. Use the direct email option below to send your prepared inquiry without retyping."
        );
      } else {
        setSubmissionStatus("error");
        setStatusMessage(
          result.message ||
            "We could not submit your inquiry right now. Please try again or email us directly."
        );
      }
    } catch {
      setSubmissionStatus("error");
      setStatusMessage(
        `A network error occurred. Please check your connection or email ${SITE_CONFIG.contactEmail} directly.`
      );
    }
  };

  return (
    <section
      aria-label="Project Inquiry Form"
      className="py-16 sm:py-22 bg-[#F4F7FB]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Consultation Expectations & Direct Contact */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl bg-white border border-[#DCE4EE] p-7 sm:p-8 space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#101828] font-[family-name:var(--font-heading)]">
                  How Initial Discussions Work
                </h2>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Share a clear summary of your business challenge, current tools, or product goals. We use your note to prepare a focused conversation.
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="p-2 rounded-lg bg-[#E6F8FB] text-[#0E7490] border border-[#16B8D4]/30 shrink-0 mt-0.5">
                    <Compass className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#101828]">
                      Problem &amp; Workflow Review
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-relaxed">
                      We look at the operational issue you want to resolve before suggesting specific software or tooling.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-2 rounded-lg bg-[#E6F8FB] text-[#0E7490] border border-[#16B8D4]/30 shrink-0 mt-0.5">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#101828]">
                      Practical Scope &amp; Options
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-relaxed">
                      We outline realistic architecture choices, phased milestones, and whether custom engineering is the right fit.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-2 rounded-lg bg-[#E6F8FB] text-[#0E7490] border border-[#16B8D4]/30 shrink-0 mt-0.5">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#101828]">
                      Confidentiality Respected
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-relaxed">
                      Information shared regarding your operations, internal workflows, or product concept is handled privately.
                    </p>
                  </div>
                </div>
              </div>

              {/* Direct Email */}
              <div className="pt-6 border-t border-[#DCE4EE] space-y-2">
                <p className="text-xs font-mono uppercase tracking-wider text-slate-500">
                  Direct Email
                </p>
                <a
                  href={`mailto:${SITE_CONFIG.contactEmail}`}
                  className="inline-flex items-center gap-2 text-sm font-mono font-semibold text-[#0E7490] hover:text-[#101828] transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  <span>{SITE_CONFIG.contactEmail}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl bg-white border border-[#DCE4EE] p-7 sm:p-9">
              {submissionStatus === "success" ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="py-10 px-4 text-center space-y-5"
                >
                  <div className="w-14 h-14 rounded-full bg-[#E6F8FB] border border-[#16B8D4]/40 flex items-center justify-center mx-auto text-[#0E7490]">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h3 className="text-2xl font-bold text-[#101828] font-[family-name:var(--font-heading)]">
                    Inquiry Delivered
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 max-w-md mx-auto leading-relaxed">
                    {statusMessage}
                  </p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setSubmissionStatus("idle")}
                      className="px-6 py-2.5 rounded-lg text-sm font-semibold text-[#101828] bg-[#F4F7FB] hover:bg-[#16B8D4] border border-[#DCE4EE] transition-colors"
                    >
                      Submit Another Inquiry
                    </button>
                  </div>
                </div>
              ) : submissionStatus === "fallback" && submittedPayload ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="py-6 space-y-6"
                >
                  <div className="p-4 rounded-xl bg-[#E6F8FB] border border-[#16B8D4]/40 flex items-start gap-3 text-[#101828]">
                    <Mail className="w-5 h-5 text-[#0E7490] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <h3 className="text-base font-bold font-[family-name:var(--font-heading)]">
                        Ready to Send via Your Email Client
                      </h3>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {statusMessage}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F4F7FB] border border-[#DCE4EE]">
                    <p className="text-xs font-mono uppercase tracking-wider text-slate-500 mb-2">
                      Prepared Inquiry Summary
                    </p>
                    <pre className="text-xs text-slate-700 whitespace-pre-wrap font-sans leading-relaxed">
                      {buildInquirySummary(submittedPayload)}
                    </pre>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={buildMailtoHref(submittedPayload)}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold text-[#101828] bg-[#16B8D4] hover:bg-[#0E9EB8] transition-colors"
                    >
                      <Mail className="w-4 h-4" />
                      <span>Open in Email App</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>

                    <button
                      type="button"
                      onClick={handleCopySummary}
                      className="inline-flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-semibold text-[#101828] bg-[#F4F7FB] hover:bg-slate-200/70 border border-[#DCE4EE] transition-colors"
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4 text-[#0E7490]" />
                          <span>Copied to Clipboard</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Copy Summary</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setSubmissionStatus("idle")}
                      className="text-sm font-medium text-slate-600 hover:text-[#101828] px-3 py-2"
                    >
                      Edit Form
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  noValidate
                  className="space-y-5"
                >
                  {submissionStatus === "error" && (
                    <div
                      role="alert"
                      aria-live="assertive"
                      className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3 text-red-800 text-sm"
                    >
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
                      <div>
                        <p className="font-semibold">Unable to submit inquiry</p>
                        <p className="text-xs text-red-700 mt-0.5">
                          {statusMessage}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Honeypot field */}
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

                  {/* Name & Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="fullName"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#101828] mb-2"
                      >
                        Name <span className="text-[#0E7490]">*</span>
                      </label>
                      <input
                        id="fullName"
                        type="text"
                        placeholder="Your full name"
                        autoComplete="name"
                        aria-invalid={!!errors.fullName}
                        aria-describedby={
                          errors.fullName ? "fullName-error" : undefined
                        }
                        className={`w-full px-4 py-3 rounded-lg bg-white border text-[#101828] placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#16B8D4]/30 transition-colors ${
                          errors.fullName
                            ? "border-red-500 focus:border-red-500"
                            : "border-[#DCE4EE] focus:border-[#16B8D4]"
                        }`}
                        {...register("fullName")}
                      />
                      {errors.fullName && (
                        <p
                          id="fullName-error"
                          className="mt-1.5 text-xs text-red-600"
                        >
                          {errors.fullName.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="email"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#101828] mb-2"
                      >
                        Email <span className="text-[#0E7490]">*</span>
                      </label>
                      <input
                        id="email"
                        type="email"
                        placeholder="name@company.com"
                        autoComplete="email"
                        aria-invalid={!!errors.email}
                        aria-describedby={
                          errors.email ? "email-error" : undefined
                        }
                        className={`w-full px-4 py-3 rounded-lg bg-white border text-[#101828] placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#16B8D4]/30 transition-colors ${
                          errors.email
                            ? "border-red-500 focus:border-red-500"
                            : "border-[#DCE4EE] focus:border-[#16B8D4]"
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

                  {/* Company & Service */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="companyName"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#101828] mb-2"
                      >
                        Company or Organization{" "}
                        <span className="text-[11px] text-slate-400 font-normal normal-case">
                          (Optional)
                        </span>
                      </label>
                      <input
                        id="companyName"
                        type="text"
                        placeholder="Company or team name"
                        autoComplete="organization"
                        className="w-full px-4 py-3 rounded-lg bg-white border border-[#DCE4EE] focus:border-[#16B8D4] focus:ring-2 focus:ring-[#16B8D4]/30 text-[#101828] placeholder-slate-400 text-sm focus:outline-none transition-colors"
                        {...register("companyName")}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="service-select"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#101828] mb-2"
                      >
                        Service of Interest{" "}
                        <span className="text-[#0E7490]">*</span>
                      </label>
                      <select
                        id="service-select"
                        aria-invalid={!!errors.service}
                        aria-describedby={
                          errors.service ? "service-error" : undefined
                        }
                        className={`w-full px-4 py-3 rounded-lg bg-white border text-[#101828] text-sm focus:outline-none focus:ring-2 focus:ring-[#16B8D4]/30 transition-colors ${
                          errors.service
                            ? "border-red-500 focus:border-red-500"
                            : "border-[#DCE4EE] focus:border-[#16B8D4]"
                        }`}
                        {...register("service")}
                      >
                        <option value="">Select a service area</option>
                        {CONTACT_SERVICE_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                      {errors.service && (
                        <p
                          id="service-error"
                          className="mt-1.5 text-xs text-red-600"
                        >
                          {errors.service.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Budget Range & Expected Timeline */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="budget"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#101828] mb-2"
                      >
                        Budget Range{" "}
                        <span className="text-[11px] text-slate-400 font-normal normal-case">
                          (Optional)
                        </span>
                      </label>
                      <select
                        id="budget"
                        className="w-full px-4 py-3 rounded-lg bg-white border border-[#DCE4EE] focus:border-[#16B8D4] focus:ring-2 focus:ring-[#16B8D4]/30 text-[#101828] text-sm focus:outline-none transition-colors"
                        {...register("budget")}
                      >
                        <option value="">Select budget range</option>
                        {CONTACT_BUDGET_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="timeline"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#101828] mb-2"
                      >
                        Expected Timeline{" "}
                        <span className="text-[11px] text-slate-400 font-normal normal-case">
                          (Optional)
                        </span>
                      </label>
                      <select
                        id="timeline"
                        className="w-full px-4 py-3 rounded-lg bg-white border border-[#DCE4EE] focus:border-[#16B8D4] focus:ring-2 focus:ring-[#16B8D4]/30 text-[#101828] text-sm focus:outline-none transition-colors"
                        {...register("timeline")}
                      >
                        <option value="">Select target timeline</option>
                        {CONTACT_TIMELINE_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Project Description */}
                  <div>
                    <label
                      htmlFor="message"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#101828] mb-2"
                    >
                      Project Description{" "}
                      <span className="text-[#0E7490]">*</span>
                    </label>
                    <textarea
                      id="message"
                      rows={5}
                      placeholder="Describe the business problem you are addressing, current systems or tools in use, and what a helpful outcome looks like."
                      aria-invalid={!!errors.message}
                      aria-describedby={
                        errors.message ? "message-error" : undefined
                      }
                      className={`w-full px-4 py-3 rounded-lg bg-white border text-[#101828] placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#16B8D4]/30 transition-colors resize-y ${
                        errors.message
                          ? "border-red-500 focus:border-red-500"
                          : "border-[#DCE4EE] focus:border-[#16B8D4]"
                      }`}
                      {...register("message")}
                    />
                    {errors.message && (
                      <p
                        id="message-error"
                        className="mt-1.5 text-xs text-red-600"
                      >
                        {errors.message.message}
                      </p>
                    )}
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={submissionStatus === "submitting"}
                      className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-lg text-sm font-semibold text-[#101828] bg-[#16B8D4] hover:bg-[#0E9EB8] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {submissionStatus === "submitting" ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Submitting Inquiry...</span>
                        </>
                      ) : (
                        <>
                          <span>Send Project Inquiry</span>
                          <Send className="w-4 h-4" />
                        </>
                      )}
                    </button>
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
