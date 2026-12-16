import Link from "next/link";
import type { ReactNode } from "react";
import { NewsCard } from "@/components/cards/NewsCard";
import { PaperCard } from "@/components/cards/PaperCard";
import { ProjectTile } from "@/components/cards/ProjectTile";
import { getHomeContent, getLatestNews, getLatestProjects, getLatestResearchPapers } from "@/lib/data";

function Block({ title, href, grid, children }: { title: string; href: string; grid: string; children: ReactNode }) {
  return (
    <div className="latest">
      <div className="latest-head">
        <h3 className="serif">{title}</h3>
        <Link href={href}>View all →</Link>
      </div>
      <div className={grid}>{children}</div>
    </div>
  );
}

export async function InsideLab() {
  const [{ lab }, papers, projects, news] = await Promise.all([getHomeContent(), getLatestResearchPapers(), getLatestProjects(), getLatestNews()]);
  return (
    <>
      <section className="sec" id="lab">
        <p className="label">{lab.label}</p>
        <h2 className="serif h2">{lab.title}</h2>
      </section>
      <div className="latest-stack">
        <Block title="Research papers" href="/research" grid="card-grid papers">
          {papers.map((p) => <PaperCard key={p.slug} p={{ slug: p.slug, title: p.title, summary: p.summary, area: p.area, date: p.date, pdf: p.pdf, preview: p.preview }} />)}
        </Block>
        <Block title="Project showcase" href="/projects" grid="tile-grid">
          {projects.map((p) => <ProjectTile key={p.slug} p={{ slug: p.slug, title: p.title, logo: p.logo }} />)}
        </Block>
        <Block title="News" href="/news" grid="card-grid news">
          {news.map((p) => <NewsCard key={p.slug} p={{ slug: p.slug, title: p.title, summary: p.summary, category: p.category, date: p.date, banner: p.banner }} />)}
        </Block>
      </div>
    </>
  );
}
