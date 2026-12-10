import { MediaOrbit } from "@/components/media-orbit/MediaOrbit";
import { getHomeContent, getNewsPosts, getProjects, getResearchPapers } from "@/lib/content";
import { cols } from "@/lib/ui";
import { ContentCard } from "./ContentCard";

export async function InsideLab() {
  const [{ lab }, papers, projects, news] = await Promise.all([getHomeContent(), getResearchPapers(), getProjects(), getNewsPosts()]);
  const pick = <T extends { slug: string; title: string }>(xs: T[]) => xs.slice(0, 3).map((x) => ({ key: x.slug, title: x.title }));
  return (
    <>
      <section className="sec" id="lab">
        <p className="label">{lab.label}</p>
        <h2 className="serif h2">{lab.title}</h2>
      </section>
      <div className="media"><MediaOrbit /></div>
      <div className="cells" style={cols(1, 3)}>
        <ContentCard title="Research papers" href="/research" cta="Read the research" items={pick(papers)} />
        <ContentCard title="Project showcase" href="/projects" cta="See the projects" items={pick(projects)} />
        <ContentCard title="News" href="/news" cta="Read the news" items={pick(news)} />
      </div>
      <div className="strip" aria-hidden="true" />
    </>
  );
}
