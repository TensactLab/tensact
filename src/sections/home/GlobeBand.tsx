import { Reveal } from "@/components/motion/Reveal";
import { Globe } from "@/components/globe/Globe";
import { Heading } from "@/components/ui/Heading";
import { GLOBE } from "@/config/globe";
import { getHomePage } from "@/lib/data";

/** The interactive globe, centred on Nigeria. */
export async function GlobeBand() {
  const { globe } = await getHomePage();
  return (
    <section className="sec globe-band">
      <Heading title={globe.title} accent={globe.accent} />
      {globe.text && <p className="lede">{globe.text}</p>}
      <Reveal className="globe-stage" y={40}><Globe highlight={GLOBE.highlight} home={GLOBE.home} /></Reveal>
    </section>
  );
}
