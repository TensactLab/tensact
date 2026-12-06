import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { FOUNDER, PRINCIPLES } from "@/lib/constants";
import { cols } from "@/lib/ui";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <>
      <PageHeader
        label="About"
        title="We explore the unknown."
        intro="Tensact Labs is an independent technology research and development organization exploring the foundations of emerging technologies and complex computational systems."
        art="about"
      />
      <section className="sec prose">
        <p>We investigate problems, challenge conventional approaches, and engineer technologies across software, cryptography, distributed systems, artificial intelligence, and computational infrastructure.</p>
        <p>Our work is driven by intellectual curiosity, independent research, and a commitment to building systems that extend technological capabilities.</p>
        <p>We believe meaningful innovation begins with understanding how things work, questioning how they could work better, and having the engineering discipline to make those possibilities real.</p>
        <p>At Tensact Labs, we don’t see technology as a collection of isolated products. We see it as an interconnected field of ideas, systems, and possibilities that can be explored, developed, and advanced.</p>
      </section>
      <div className="cells ticks p5" style={cols(2, 5)}>
        {PRINCIPLES.map((p) => (
          <div key={p}>{p}</div>
        ))}
      </div>
      <div className="strip" aria-hidden="true" />
      <section className="sec" id="team">
        <p className="label">Who we are</p>
        <h2 className="serif h2">Founder</h2>
        <div className="founder">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={FOUNDER.photo} alt={FOUNDER.name} width={240} height={240} />
          <div>
            <h3 className="serif card-h">{FOUNDER.name}</h3>
            <p className="role">{FOUNDER.role}</p>
            <p className="item-text">{FOUNDER.bio}</p>
            <div className="btns left">
              <a className="btn ghost" href={FOUNDER.x} target="_blank" rel="noopener noreferrer">X</a>
              <a className="btn ghost" href={FOUNDER.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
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
