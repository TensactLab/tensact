import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleLayout } from "@/components/ui/ArticleLayout";
import { getResearchPaper, getResearchPapers } from "@/lib/data";
import { itemMetadata } from "@/lib/seo";
import { sanityImage } from "@/sanity/fetch";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getResearchPapers()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getResearchPaper(slug);
  if (!p) return { title: "Not found" };
  return itemMetadata({ title: p.title, description: p.summary, path: `/research/${p.slug}`, date: p.date });
}

export default async function ResearchArticle({ params }: Props) {
  const { slug } = await params;
  const p = await getResearchPaper(slug);
  if (!p) notFound();
  return (
    <ArticleLayout
      banner="contours"
      label={p.area}
      title={p.title}
      date={p.date}
      byline={p.authors}
      summary={p.summary}
      body={p.body}
      path={`/research/${p.slug}`}
      backHref="/research"
      backLabel="Research"
      // eslint-disable-next-line @next/next/no-img-element
      hero={<img className="hero-banner" src={sanityImage(p.cover, 1600)} alt="" />}
    />
  );
}
