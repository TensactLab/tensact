import Link from "next/link";
import { Heading } from "@/components/ui/Heading";
import { formatMonth } from "@/lib/format";
import { getHomePage, getProjects } from "@/lib/data";
import { sanityImage } from "@/sanity/fetch";
import { ScrollRow } from "./ScrollRow";

/** "Latest projects": a row of logo cards that scrolls sideways. */
export async function ProjectsCarousel() {
  const [{ projects: copy }, projects] = await Promise.all([getHomePage(), getProjects()]);
  if (!projects.length) return null;
  return (
    <section className="sec left carousel-sec" id="projects">
      <Heading title={copy.title} accent={copy.accent} />
      {copy.text && <p className="lede">{copy.text}</p>}
      <ScrollRow label="Projects">
        {projects.slice(0, 8).map((p) => (
          <li key={p.slug}>
            <Link href={`/projects/${p.slug}`} className="proj-card">
              <span className={`proj-media${p.banner ? " has-banner" : ""}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.banner ? sanityImage(p.banner, 800) : sanityImage(p.logo, 400)} alt="" loading="lazy" />
              </span>
              <span className="proj-name">{p.title}</span>
              <span className="proj-text">{p.summary}</span>
              <span className="proj-date">Updated {formatMonth(p.date)}</span>
              <span className="proj-go">View the project</span>
            </Link>
          </li>
        ))}
      </ScrollRow>
      <Link href="/projects" className="more-link">View all {projects.length} projects</Link>
    </section>
  );
}
