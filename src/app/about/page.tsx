import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { PageHeader } from "@/components/ui/PageHeader";
import { getAboutContent, getFocusAreas, getPartners, getPrinciples, getTeam } from "@/lib/data";
import { Approach } from "@/sections/home/Approach";
import { PartnersSection } from "@/sections/about/PartnersSection";
import { TeamSection } from "@/sections/about/TeamSection";

export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
  const [about, principles, team, partners, areas] = await Promise.all([getAboutContent(), getPrinciples(), getTeam(), getPartners(), getFocusAreas()]);
  const [lead, ...rest] = about.paragraphs;
  const facts = [
    { n: areas.length, l: "Research areas" },
    { n: team.length, l: "Core team" },
    { n: partners.length, l: "Partners" },
    { n: "Open", l: "Source by default" },
  ];
  return (
    <>
      <PageHeader label="About" title={about.title} intro={about.intro} banner="waves" tall />

      <section className="sec left about-story">
        <Reveal y={24}>
          <p className="label">Who we are</p>
          <p className="about-lead serif">{lead}</p>
        </Reveal>
        <Reveal y={24} delay={0.08}>
          <div className="about-rest">{rest.map((p) => <p key={p}>{p}</p>)}</div>
        </Reveal>
      </section>

      <section className="sec left about-values">
        <p className="label">What guides us</p>
        <ul className="pgrid">
          {principles.map((p, i) => (
            <li key={p}><span>{String(i + 1).padStart(2, "0")}</span>{p}</li>
          ))}
        </ul>
      </section>

      <Approach />

      <section className="band dark about-facts" aria-label="Tensact Labs at a glance">
        <div className="wrap">
          <dl>
            {facts.map((f) => (
              <div key={f.l}><dd className="serif">{f.n}</dd><dt>{f.l}</dt></div>
            ))}
          </dl>
        </div>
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
