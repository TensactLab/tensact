import { Globe } from "@/components/globe/Globe";
import { GLOBE } from "@/config/globe";
import { getHomeContent } from "@/lib/content";
import { StatementPager } from "./StatementPager";

export async function Hero() {
  const { hero } = await getHomeContent();
  return (
    <section className="globe-hero" aria-labelledby="hero-title">
      <Globe highlight={GLOBE.highlight} home={GLOBE.home} />
      <div className="globe-copy">
        <h1 id="hero-title" className="serif">{hero.title}</h1>
        <p>{hero.intro}</p>
      </div>
      <StatementPager statements={hero.statements} tag={hero.tag} />
      <a className="jump" href="#areas">{hero.cta}</a>
    </section>
  );
}
