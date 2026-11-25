import { Hero } from "@/components/sections/Hero";
import { ValueProposition } from "@/components/sections/ValueProposition";
import { Services } from "@/components/sections/Services";
import { About } from "@/components/sections/About";
import { FeaturedProjects } from "@/components/sections/FeaturedProjects";
import { DevelopmentProcess } from "@/components/sections/DevelopmentProcess";
import { WhyChooseUs } from "@/components/sections/WhyChooseUs";
import { Contact } from "@/components/sections/Contact";

export default function Home() {
  return (
    <main id="main-content" className="flex-1 flex flex-col">
      <Hero />
      <ValueProposition />
      <Services />
      <About />
      <FeaturedProjects />
      <DevelopmentProcess />
      <WhyChooseUs />
      <Contact />
    </main>
  );
}
