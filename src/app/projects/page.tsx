import type { Metadata } from "next";
import { ProjectTile } from "@/components/cards/ProjectTile";
import { PageHeader } from "@/components/ui/PageHeader";
import { getProjects } from "@/lib/data";

export const metadata: Metadata = { title: "Project showcase" };

export default async function ProjectsPage() {
  const projects = await getProjects();
  return (
    <>
      <PageHeader label="Project showcase" title="Project showcase" intro="Systems and experiments we are building and testing." scene="cube" seed={2} />
      <section className="browse">
        <div className="tile-grid">
          {projects.map((p) => <ProjectTile key={p.slug} p={{ slug: p.slug, title: p.title, logo: p.logo }} />)}
        </div>
      </section>
    </>
  );
}
