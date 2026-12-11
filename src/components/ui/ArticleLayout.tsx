import Link from "next/link";
import { Thumbnail } from "./Thumbnail";
import { formatDate } from "@/lib/format";

export function ArticleLayout({ label, title, date, thumbnail, summary, backHref, backLabel, placeholder }: {
  label: string; title: string; date?: string; thumbnail?: string; summary: string; backHref: string; backLabel: string; placeholder?: boolean;
}) {
  return (
    <article className="article">
      <Link href={backHref} className="article-back">← {backLabel}</Link>
      <p className="label">{label}{date ? ` · ${formatDate(date)}` : ""}</p>
      <h1 className="serif article-title">{title}</h1>
      <div className="article-media"><Thumbnail src={thumbnail} alt={title} /></div>
      <p className="article-summary">{summary}</p>
      {placeholder && <p className="article-note">The full write-up will appear here once it is published.</p>}
    </article>
  );
}
