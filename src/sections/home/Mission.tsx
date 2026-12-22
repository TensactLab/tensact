import { AsciiArt } from "@/components/ascii/AsciiArt";
import { Reveal } from "@/components/motion/Reveal";
import Link from "next/link";
import { Heading } from "@/components/ui/Heading";
import { getHomePage } from "@/lib/data";
import { sanityImage } from "@/sanity/fetch";

/** Dark band: the mission statement and, when one is set in the CMS, an upcoming event. */
export async function Mission() {
  const { mission, event } = await getHomePage();
  return (
    <section className="band dark" id="mission">
      <div className="wrap">
        <Reveal><div className="mission">
          <Heading title={mission.title} accent={mission.accent} />
          <div>
            <p className="mission-text">{mission.text}</p>
            <Link href={mission.ctaHref} className="btn light">{mission.ctaLabel}</Link>
          </div>
        </div></Reveal>
        {event && event.title && (
          <Reveal><div className="event">
            <div className="event-copy">
              <p className="label">{event.label}</p>
              <h3 className="serif">{event.title}</h3>
              <p>{event.text}</p>
              <dl>
                <div><dt>Date</dt><dd>{event.date}</dd></div>
                <div><dt>Format</dt><dd>{event.format}</dd></div>
              </dl>
              <Link href={event.ctaHref} className="btn light">{event.ctaLabel}</Link>
            </div>
            <div className="event-media">
              {event.image
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={sanityImage(event.image, 1000)} alt="" />
                : <AsciiArt scene="wave" seed={2} dark />}
            </div>
          </div></Reveal>
        )}
      </div>
    </section>
  );
}
