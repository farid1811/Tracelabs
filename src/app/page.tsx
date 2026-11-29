import type { Metadata } from "next";
import { Hero } from "@/components/sections/Hero";
import { ProblemSection } from "@/components/sections/ProblemSection";
import { ServicesOverview } from "@/components/sections/ServicesOverview";
import { HowWeWork } from "@/components/sections/HowWeWork";
import { WhyTraceLabs } from "@/components/sections/WhyTraceLabs";
import { FinalCtaBand } from "@/components/ui/FinalCtaBand";
import { SITE_CONFIG } from "@/lib/constants";

export const metadata: Metadata = {
  title: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
  description: SITE_CONFIG.positioning,
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  return (
    <main id="main-content" className="flex-1 flex flex-col">
      <Hero />
      <ProblemSection />
      <ServicesOverview />
      <HowWeWork />
      <WhyTraceLabs />
      <FinalCtaBand />
    </main>
  );
}
