import type { Metadata } from "next";
import Link from "next/link";
import { Thumbnail } from "@/components/ui/Thumbnail";
import { PageHeader } from "@/components/ui/PageHeader";
import { getProjects } from "@/lib/data";

export const metadata: Metadata = { title: "Project showcase" };

export default async function ProjectsPage() {
  const projects = await getProjects();
  return (
    <>
      <PageHeader label="Project showcase" title="Project showcase" intro="Systems and experiments we are building and testing." art="projects" />
      <div className="project-grid">
        {projects.map((p) => (
          <article key={p.slug} className="project">
            <Link href={`/projects/${p.slug}`}>
            <Thumbnail src={p.thumbnail} alt={p.title} />
            <div className="project-body">
              <p className="label">{p.area}</p>
              <h2 className="item-title">{p.title}</h2>
              <p className="item-text">{p.summary}</p>
              {p.placeholder && <span className="tag">Placeholder</span>}
            </div>
            </Link>
          </article>
        ))}
      </div>
    </>
  );
}
