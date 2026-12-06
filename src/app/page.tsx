import Link from "next/link";
import { Illustration } from "@/components/ui/Illustration";
import { Reveal } from "@/components/ui/Reveal";
import { MediaOrbit } from "@/components/media-orbit/MediaOrbit";
import { AREAS, PRINCIPLES } from "@/lib/constants";
import { POSTS, PROJECTS, RESEARCH, type Entry } from "@/lib/content";
import { cols } from "@/lib/ui";

function Card({ title, href, cta, items }: { title: string; href: string; cta: string; items: Entry[] }) {
  return (
    <div className="card">
      <h3 className="serif card-h">{title}</h3>
      <Link href={href} className="btn full">{cta}</Link>
      <ul className="rows">
        {items.map((e) => (
          <li key={e.slug}>
            <Link href={href}>
              <span>{e.title}</span>
              <span aria-hidden="true">→</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      <section className="sec first hero">
        <Reveal>
          <p className="label">Independent technology research</p>
          <h1 className="serif h1">Research. Engineering. Innovation.</h1>
          <p className="lede">
            Tensact Labs is an independent technology research and development organization exploring the foundations of emerging technologies and complex computational systems.
          </p>
          <div className="btns">
            <Link href="/research" className="btn">Research papers</Link>
            <Link href="/projects" className="btn ghost">Project showcase</Link>
          </div>
        </Reveal>
      </section>
      <div className="art"><Illustration name="hero" ratio="16 / 6" /></div>
      <div className="cells ticks" style={cols(2, 6)}>
        {["Software", "Cryptography", "Distributed systems", "Artificial intelligence", "Infrastructure", "Emerging technologies"].map((t) => (
          <div key={t}>{t}</div>
        ))}
      </div>
      <div className="strip" aria-hidden="true" />

      <section className="sec" id="areas">
        <p className="label">What we do</p>
        <h2 className="serif h2">We investigate problems and engineer technologies</h2>
        <p className="lede">
          We investigate problems, challenge conventional approaches, and engineer technologies across software, cryptography, distributed systems, artificial intelligence, and computational infrastructure.
        </p>
      </section>
      <div className="cells areas" style={cols(1, 3)}>
        {AREAS.map((a, i) => (
          <div key={a.title} className="area">
            <span className="label">{String(i + 1).padStart(2, "0")}</span>
            <h3>{a.title}</h3>
            <p>{a.text}</p>
          </div>
        ))}
      </div>
      <div className="strip" aria-hidden="true" />

      <section className="sec" id="approach">
        <p className="label">Our approach</p>
        <h2 className="serif h2">Understand how things work. Question how they could work better.</h2>
        <p className="lede">
          We believe meaningful innovation begins with understanding how things work, questioning how they could work better, and having the engineering discipline to make those possibilities real.
        </p>
      </section>
      <div className="art"><Illustration name="approach" ratio="16 / 5" /></div>
      <div className="cells ticks p5" style={cols(2, 5)}>
        {PRINCIPLES.map((p) => (
          <div key={p}>{p}</div>
        ))}
      </div>
      <div className="strip" aria-hidden="true" />

      <section className="sec" id="lab">
        <p className="label">Inside the lab</p>
        <h2 className="serif h2">Papers, projects, and writing</h2>
      </section>
      <div className="media"><MediaOrbit /></div>
      <div className="cells" style={cols(1, 3)}>
        <Card title="Research papers" href="/research" cta="Read the research" items={RESEARCH} />
        <Card title="Project showcase" href="/projects" cta="See the projects" items={PROJECTS} />
        <Card title="Blog" href="/blog" cta="Read the blog" items={POSTS} />
      </div>
      <div className="strip" aria-hidden="true" />

      <section className="sec">
        <p className="label">What comes next</p>
        <h2 className="serif h2">We explore the unknown. We engineer what comes next.</h2>
        <p className="lede">
          At Tensact Labs, we don’t see technology as a collection of isolated products. We see it as an interconnected field of ideas, systems, and possibilities that can be explored, developed, and advanced.
        </p>
        <div className="btns"><Link href="/about" className="btn">About Tensact Labs</Link></div>
      </section>
      <div className="art"><Illustration name="closing" ratio="16 / 6" /></div>
    </>
  );
}
