import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleLayout } from "@/components/ui/ArticleLayout";
import { getNewsPost, getNewsPosts } from "@/lib/data";
import { itemMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getNewsPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getNewsPost(slug);
  if (!p) return { title: "Not found" };
  return itemMetadata({ title: p.title, description: p.summary, path: `/news/${p.slug}`, date: p.date });
}

export default async function NewsPage({ params }: Props) {
  const { slug } = await params;
  const p = await getNewsPost(slug);
  if (!p) notFound();
  return (
    <ArticleLayout label={p.category} title={p.title} date={p.date} thumbnail={p.thumbnail} summary={p.summary} backHref="/news" backLabel="News" placeholder={p.placeholder} />
  );
}
