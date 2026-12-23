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
            {stats.map((s) => (
              <li key={s.label} className="stat">
                <div className="stat-top">
                  <p className="stat-value serif"><CountUp value={s.value} /></p>
                  {s.faces.length > 0 && (
                    <div className="stat-faces" aria-hidden="true">
                      {s.faces.map((f, k) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={`${f.src}-${k}`} src={f.src} alt="" width="34" height="34" loading="lazy" style={{ zIndex: s.faces.length - k }} />
                      ))}
                      {s.more > 0 && <span className="stat-more">+{s.more}</span>}
                    </div>
                  )}
                </div>
                <p className="stat-label">{s.label}</p>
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
