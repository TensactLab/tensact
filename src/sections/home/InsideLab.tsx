import { MediaOrbit } from "@/components/media-orbit/MediaOrbit";
import { getHomeContent, getLatestNews, getLatestProjects, getLatestResearchPapers } from "@/lib/data";
import { LatestColumn } from "./LatestColumn";

export async function InsideLab() {
  const [{ lab }, papers, projects, news] = await Promise.all([getHomeContent(), getLatestResearchPapers(), getLatestProjects(), getLatestNews()]);
  return (
    <>
      <section className="sec" id="lab">
        <p className="label">{lab.label}</p>
        <h2 className="serif h2">{lab.title}</h2>
      </section>
      <div className="media"><MediaOrbit /></div>
      <div className="latest-grid">
        <LatestColumn title="Research papers" href="/research" items={papers.map((p) => ({ key: p.slug, title: p.title, thumbnail: p.thumbnail, date: p.date }))} />
        <LatestColumn title="Project showcase" href="/projects" items={projects.map((p) => ({ key: p.slug, title: p.title, thumbnail: p.thumbnail }))} />
        <LatestColumn title="News" href="/news" items={news.map((p) => ({ key: p.slug, title: p.title, thumbnail: p.thumbnail, date: p.date }))} />
      </div>
    </>
  );
}
