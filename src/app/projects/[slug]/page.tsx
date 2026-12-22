import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleLayout } from "@/components/ui/ArticleLayout";
import { getProject, getProjects } from "@/lib/data";
import { itemMetadata } from "@/lib/seo";
import { sanityImage } from "@/sanity/fetch";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProject(slug);
  if (!p) return { title: "Not found" };
  return itemMetadata({ title: p.title, description: p.summary, path: `/projects/${p.slug}` });
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const p = await getProject(slug);
  if (!p) notFound();
  return (
    <ArticleLayout
      banner="rings"
      label={p.area}
      title={p.title}
      summary={p.summary}
      body={p.body}
      path={`/projects/${p.slug}`}
      backHref="/projects"
      backLabel="Project showcase"
      // eslint-disable-next-line @next/next/no-img-element
      hero={<span className="hero-logo"><img src={sanityImage(p.logo, 600)} alt={`${p.title} logo`} /></span>}
    />
  );
}
