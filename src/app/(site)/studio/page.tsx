import type { Metadata } from "next";
import { Hero } from "@/components/sections/Hero";
import { ProblemSection } from "@/components/sections/ProblemSection";
import { ServicesOverview } from "@/components/sections/ServicesOverview";
import { HowWeWork } from "@/components/sections/HowWeWork";
import { WhyTraceLabs } from "@/components/sections/WhyTraceLabs";
import { FinalCtaBand } from "@/components/ui/FinalCtaBand";
import { SITE_CONFIG } from "@/lib/constants";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
  description: SITE_CONFIG.positioning,
  alternates: {
    canonical: "/studio",
  },
};

export default function StudioPage() {
  return (
    <main id="main-content" className="flex-1 flex flex-col">
      <Reveal><Hero /></Reveal>
      <Reveal><ProblemSection /></Reveal>
      <Reveal><ServicesOverview /></Reveal>
      <Reveal><HowWeWork /></Reveal>
      <Reveal><WhyTraceLabs /></Reveal>
      <Reveal><FinalCtaBand /></Reveal>
    </main>
  );
}
