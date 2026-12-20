import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Principles } from "@/components/ui/Principles";
import { getAboutContent, getPrinciples } from "@/lib/data";
import { Approach } from "@/sections/home/Approach";
import { ContactSection } from "@/sections/about/ContactSection";
import { PartnersSection } from "@/sections/about/PartnersSection";
import { TeamSection } from "@/sections/about/TeamSection";

export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
  const [about, principles] = await Promise.all([getAboutContent(), getPrinciples()]);
  return (
    <>
      <PageHeader label="About" title={about.title} intro={about.intro} />
      <section className="sec prose">
        {about.paragraphs.map((p) => <p key={p}>{p}</p>)}
      </section>
      <Principles items={principles} />
      <Approach />
      <TeamSection />
      <PartnersSection />
      <ContactSection />
    </>
  );
}
