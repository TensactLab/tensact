import { Contributors } from "@/sections/home/Contributors";
import { Faq } from "@/sections/home/Faq";
import { FocusAreas } from "@/sections/home/FocusAreas";
import { GlobeBand } from "@/sections/home/GlobeBand";
import { Hero } from "@/sections/home/Hero";
import { Insights } from "@/sections/home/Insights";
import { Mission } from "@/sections/home/Mission";
import { Newsletter } from "@/sections/home/Newsletter";
import { ProjectsCarousel } from "@/sections/home/ProjectsCarousel";
import { ResearchSection } from "@/sections/home/ResearchSection";
import { Stats } from "@/sections/home/Stats";
import { WorkWithUs } from "@/sections/home/WorkWithUs";
import { getHomePage } from "@/lib/data";
import { Videos } from "@/sections/home/Videos";
import { Statement } from "@/sections/home/Statement";

/** The home page is a stack of independent sections: edit, reorder, or replace them one at a time. Text comes from Sanity. */
export default async function HomePage() {
  const { statement } = await getHomePage();
  return (
    <>
      <Hero />
      <Stats />
      <Statement text={statement} />
      <ProjectsCarousel />
      <FocusAreas />
      <ResearchSection />
      <Insights />
      <Videos />
      <Mission />
      <GlobeBand />
      <Contributors />
      <WorkWithUs />
      <Newsletter />
      <Faq />
    </>
  );
}
