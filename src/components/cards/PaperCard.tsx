import { Reveal } from "@/components/motion/Reveal";
import Link from "next/link";
import { formatDate } from "@/lib/format";
import { sanityImage } from "@/sanity/fetch";

export interface PaperItem { slug: string; title: string; summary: string; area: string; date: string; cover: string }

/** A research article: wide cover, "Topic · date", title and abstract. Clicking opens the full article. */
export function PaperCard({ p }: { p: PaperItem }) {
  return (
    <Reveal><Link className="card paper-card" href={`/research/${p.slug}`}>
      <span className="news-banner">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={sanityImage(p.cover, 1000)} alt="" loading="lazy" />
      </span>
      <span className="card-meta">{p.area} · {formatDate(p.date)}</span>
      <span className="card-title">{p.title}</span>
      <span className="card-text">{p.summary}</span>
    </Link></Reveal>
  );
}
