import { Reveal } from "@/components/motion/Reveal";
import Link from "next/link";
import { formatDate } from "@/lib/format";
import { sanityImage } from "@/sanity/fetch";

export interface NewsItem { slug: string; title: string; summary: string; category: string; date: string; banner: string }

/** A news post: wide banner, "Category · date", title and a short excerpt. */
export function NewsCard({ p }: { p: NewsItem }) {
  return (
    <Reveal><Link className="card news-card" href={`/news/${p.slug}`}>
      <span className="news-banner">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={sanityImage(p.banner, 1000)} alt="" loading="lazy" />
      </span>
      <span className="card-meta">{p.category} · {formatDate(p.date)}</span>
      <span className="card-title">{p.title}</span>
      <span className="card-text">{p.summary}</span>
    </Link></Reveal>
  );
}
