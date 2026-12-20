import { Reveal } from "@/components/motion/Reveal";
import Link from "next/link";
import { Heading } from "@/components/ui/Heading";
import { Illustration } from "@/components/ui/Illustration";
import { getFocusAreas, getHomePage } from "@/lib/data";

/** "How we work with you": two numbered cards and the list of what we work on. */
export async function WorkWithUs() {
  const [{ work }, areas] = await Promise.all([getHomePage(), getFocusAreas()]);
  return (
    <section className="sec left" id="work">
      <Heading title={work.title} accent={work.accent} />
      {work.text && <p className="lede">{work.text}</p>}
      <div className="work-grid">
        {work.cards.map((c, i) => (
          <Reveal key={c.title} delay={i * 0.12}><article className="work-card">
            <span className="label">{String(i + 1).padStart(2, "0")}</span>
            <div className="work-art"><Illustration name={`area-${i === 0 ? 3 : 5}`} ratio="16 / 9" alt="" /></div>
            <h3>{c.title}</h3>
            <p>{c.text}</p>
            <Link href={c.href} className="btn">{c.ctaLabel}</Link>
          </article></Reveal>
        ))}
      </div>
      {areas.length > 0 && (
        <div className="help">
          <p className="label">What we work on</p>
          <ul>{areas.map((a) => <li key={a.title}>{a.title}</li>)}</ul>
        </div>
      )}
    </section>
  );
}
