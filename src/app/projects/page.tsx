import type { Metadata } from "next";
import { Illustration } from "@/components/ui/Illustration";
import { PageHeader } from "@/components/ui/PageHeader";
import { getProjects } from "@/lib/content";
import { cols } from "@/lib/ui";

export const metadata: Metadata = { title: "Project showcase" };

export default async function ProjectsPage() {
  const projects = await getProjects();
  return (
    <>
      <PageHeader label="Project showcase" title="Project showcase" intro="Systems and experiments we are building and testing." art="projects" />
      <div className="cells" style={cols(1, 2)}>
        {projects.map((p, i) => (
          <article key={p.slug} className="project">
            <Illustration name={`project-${i + 1}`} ratio="4 / 3" />
            <div className="project-body">
              <p className="label">{p.area}</p>
              <h2 className="item-title">{p.title}</h2>
              <p className="item-text">{p.summary}</p>
              {p.placeholder && <span className="tag">Placeholder</span>}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
