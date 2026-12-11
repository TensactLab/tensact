import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Principles } from "@/components/ui/Principles";
import { getAboutContent, getPrinciples } from "@/lib/data";

export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
  const [about, principles] = await Promise.all([getAboutContent(), getPrinciples()]);
  const f = about.founder;
  return (
    <>
      <PageHeader label="About" title={about.title} intro={about.intro} art="about" />
      <section className="sec prose">
        {about.paragraphs.map((p) => <p key={p}>{p}</p>)}
      </section>
      <Principles items={principles} />
      <section className="sec" id="team">
        <p className="label">Who we are</p>
        <h2 className="serif h2">Founder</h2>
        <div className="founder">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={f.photo} alt={f.name} width={240} height={240} />
          <div>
            <h3 className="serif card-h">{f.name}</h3>
            <p className="role">{f.role}</p>
            <p className="item-text">{f.bio}</p>
            <div className="btns left">
              {f.x && <a className="btn ghost" href={f.x} target="_blank" rel="noopener noreferrer">X</a>}
              {f.linkedin && <a className="btn ghost" href={f.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>}
            </div>
          </div>
        </div>
      </section>
      <section className="sec" id="contact">
        <p className="label">Contact</p>
        <h2 className="serif h2">Contact details to be announced</h2>
      </section>
    </>
  );
}
