import { AsciiArt } from "@/components/ascii/AsciiArt";
import { Reveal } from "@/components/motion/Reveal";
import { CountUp } from "@/components/motion/CountUp";
import { Heading } from "@/components/ui/Heading";
import { getHomePage, getStats } from "@/lib/data";

const ICONS = [
  <path key="a" d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5" />,
  <path key="b" d="m12 3 8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12 4 7.5" />,
  <g key="c"><circle cx="9" cy="8" r="3" /><path d="M3.5 19c.6-3.2 2.7-5 5.5-5s4.9 1.8 5.5 5M16 6.5a3 3 0 0 1 0 5.5M18 14.3c1.6.6 2.6 2.1 3 4.7" /></g>,
  <g key="d"><circle cx="12" cy="12" r="8.5" /><path d="m15.5 8.5-2 5-5 2 2-5z" /></g>,
];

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
        <div className="wave"><AsciiArt scene="wave" seed={1} /></div>
        <div className="wrap">
          <Reveal y={36}>
          <ul className="stat-grid">
            {stats.map((s, i) => (
              <li key={s.label} className="stat">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{ICONS[i % ICONS.length]}</svg>
                <p className="stat-value serif"><CountUp value={s.value} /></p>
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
