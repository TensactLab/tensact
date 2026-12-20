import { formatDate } from "@/lib/format";
import { sanityImage } from "@/sanity/fetch";

export interface PaperItem { slug: string; title: string; summary: string; area: string; date: string; pdf: string; preview: string }

/** A research paper: a preview of its first page. Clicking opens the PDF in a new tab. */
export function PaperCard({ p }: { p: PaperItem }) {
  return (
    <a className="card paper-card" href={p.pdf} target="_blank" rel="noopener noreferrer" aria-label={`${p.title} (opens the PDF)`}>
      <span className="paper-preview">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={sanityImage(p.preview, 800)} alt={`First page of ${p.title}`} loading="lazy" />
      </span>
      <span className="card-meta">{p.area} · {formatDate(p.date)}</span>
      <span className="card-title">{p.title}</span>
      <span className="card-text">{p.summary}</span>
    </a>
  );
}
