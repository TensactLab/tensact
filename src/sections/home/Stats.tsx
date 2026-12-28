import { Reveal } from "@/components/motion/Reveal";
import { CountUp } from "@/components/motion/CountUp";
import { Heading } from "@/components/ui/Heading";
import { getHomePage, getStats } from "@/lib/data";

/** Figures band: a wave-pattern banner with four stat cards (counted from the content and from GitHub). */
export async function Stats() {
  const [{ intro }, stats] = await Promise.all([getHomePage(), getStats()]);
  return (
    <>
      <section className="sec intro">
        <Heading title={intro.title} accent={intro.accent} />
        {intro.text && <p className="lede">{intro.text}</p>}
      </section>
      <section className="band stats-band" aria-label="Tensact Labs in numbers">
        <div className="wave" aria-hidden="true" />
        <div className="wrap">
          <Reveal y={36}>
          <ul className="stat-grid">
            {stats.map((s, i) => (
              <li key={s.label} className="stat">
                <div className="stat-head"><span className="stat-label">{s.label}</span><span className="stat-index">{String(i + 1).padStart(2, "0")}</span></div>
                <p className="stat-value serif"><CountUp value={s.value} /></p>
                <p className="stat-note">{s.note}</p>
              </li>
            ))}
          </ul>
          </Reveal>
        </div>
      </section>
    </>
  );
}
