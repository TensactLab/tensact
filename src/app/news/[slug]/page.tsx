import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleLayout } from "@/components/ui/ArticleLayout";
import { getNewsPost, getNewsPosts } from "@/lib/data";
import { itemMetadata } from "@/lib/seo";
import { sanityImage } from "@/sanity/fetch";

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
    <ArticleLayout
      banner="bands"
      label={p.category}
      title={p.title}
      date={p.date}
      summary={p.summary}
      body={p.body}
      path={`/news/${p.slug}`}
      backHref="/news"
      backLabel="News"
      // eslint-disable-next-line @next/next/no-img-element
      hero={<img className="hero-banner" src={sanityImage(p.banner, 1600)} alt="" />}
    />
  );
}
