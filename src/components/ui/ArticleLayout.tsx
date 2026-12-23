import Link from "next/link";
import type { ReactNode } from "react";
import { SITE_URL } from "@/config/site";
import { formatDate } from "@/lib/format";
import type { Body } from "@/lib/data/types";
import { PortableText } from "./PortableText";
import { ShareButtons } from "./ShareButtons";

/** Shared page for a news post or a project: title, share icons, hero image, body text. */
export function ArticleLayout({ label, title, date, byline, summary, body, hero, path, backHref, backLabel }: {
  label: string; byline?: string; title: string; date?: string; summary: string; body: Body; hero: ReactNode; path: string; backHref: string; backLabel: string
}) {
  return (
    <>
    <div className="band page-band small" aria-hidden="true" />
    <article className="article">
      <Link href={backHref} className="article-back">Back to {backLabel}</Link>
      <p className="label">{label}{date ? ` · ${formatDate(date)}` : ""}</p>
      <h1 className="serif article-title">{title}</h1>
      {byline && <p className="article-byline">{byline}</p>}
      <ShareButtons url={`${SITE_URL}${path}`} path={path} title={title} />
      <div className="article-media">{hero}</div>
      <p className="article-summary">{summary}</p>
      <div className="article-body"><PortableText value={body} /></div>
    </article>
    </>
  );
}
