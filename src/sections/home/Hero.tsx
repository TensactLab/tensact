import { Reveal } from "@/components/motion/Reveal";
import Link from "next/link";
import { Heading } from "@/components/ui/Heading";
import { getHomePage } from "@/lib/data";
import { PartnerStrip } from "./PartnerStrip";

export async function Hero() {
  const { hero } = await getHomePage();
  return (
    <section className="hero">
      <Heading as="h1" immediate className="h1 hero-title" title={hero.title} accent={hero.accent} />
      <Reveal immediate delay={0.15}><p className="hero-lede">{hero.text}</p></Reveal>
      <Reveal immediate delay={0.3}>
      <div className="btns">
        <Link href={hero.ctaHref} className="btn">{hero.ctaLabel}</Link>
        <Link href={hero.secondaryHref} className="btn ghost">{hero.secondaryLabel}</Link>
      </div>
      </Reveal>
      <Reveal immediate delay={0.45}>
      <PartnerStrip label={hero.partnersLabel} />
      </Reveal>
    </section>
  );
}
