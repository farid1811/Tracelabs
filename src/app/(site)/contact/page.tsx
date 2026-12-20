import type { Metadata } from "next";
import React, { Suspense } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { ContactFormSection } from "@/components/sections/ContactFormSection";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Discuss your business challenge or technology project with TRACE Labs across software development, data intelligence, AI solutions, and process automation.",
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactPage() {
  return (
    <main id="main-content" className="flex-1 flex flex-col">
      <PageHeader
        eyebrow="Start a Conversation"
        title="Discuss Your Project With TRACE Labs"
        description="Have a business challenge or technology initiative in mind? Share the context below so we can explore a practical approach together."
      />

      <Suspense
        fallback={
          <div className="py-20 bg-[#F4F7FB] text-center text-sm text-slate-600">
            Loading inquiry form...
          </div>
        }
      >
        <Reveal><ContactFormSection /></Reveal>
      </Suspense>
    </main>
  );
}
