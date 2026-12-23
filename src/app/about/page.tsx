import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { PageHeader } from "@/components/ui/PageHeader";
import { getAboutContent, getPrinciples } from "@/lib/data";
import { PartnersSection } from "@/sections/about/PartnersSection";
import { TeamSection } from "@/sections/about/TeamSection";

export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
  const [about, principles] = await Promise.all([getAboutContent(), getPrinciples()]);
  const [lead, ...rest] = about.paragraphs;
  return (
    <>
      <PageHeader label="About" title={about.title} intro={about.intro} crowd />

      <section className="sec left about-story" id="company">
        <Reveal y={24}>
          <p className="label">The company</p>
          <p className="about-lead serif">{lead}</p>
          <div className="about-rest">{rest.map((p) => <p key={p}>{p}</p>)}</div>
        </Reveal>
        <Reveal y={24} delay={0.08}>
          <aside className="about-side" aria-label="What guides us">
            <p className="label">What guides us</p>
            <ul>
              {principles.map((p, i) => (
                <li key={p}><span>{String(i + 1).padStart(2, "0")}</span>{p}</li>
              ))}
            </ul>
          </aside>
        </Reveal>
      </section>

      <TeamSection />
      <PartnersSection />

      <section className="band dark about-cta">
        <div className="wrap">
          <h2 className="serif">Explore with <em>us.</em></h2>
          <p>Bring a question, a collaboration or your skills. We read everything.</p>
          <div className="btns">
            <Link className="btn light" href="/contact">Contact us</Link>
            <Link className="btn ghost-light" href="/careers">See open roles</Link>
          </div>
        </div>
      </section>
    </>
  );
}
