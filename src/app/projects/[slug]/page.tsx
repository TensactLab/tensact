import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleLayout } from "@/components/ui/ArticleLayout";
import { getProject, getProjects } from "@/lib/data";
import { itemMetadata } from "@/lib/seo";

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
    <ArticleLayout label={p.area} title={p.title} thumbnail={p.thumbnail} summary={p.summary} backHref="/projects" backLabel="Project showcase" placeholder={p.placeholder} />
  );
}
