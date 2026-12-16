import Link from "next/link";
import type { ReactNode } from "react";
import { SITE_URL } from "@/config/site";
import { formatDate } from "@/lib/format";
import { ShareButtons } from "./ShareButtons";

/** Shared page for a news post or a project: title, share icons, hero image, body text. */
export function ArticleLayout({ label, title, date, summary, body, hero, path, backHref, backLabel }: {
  label: string; title: string; date?: string; summary: string; body: string[]; hero: ReactNode; path: string; backHref: string; backLabel: string;
}) {
  return (
    <article className="article">
      <Link href={backHref} className="article-back">← {backLabel}</Link>
      <p className="label">{label}{date ? ` · ${formatDate(date)}` : ""}</p>
      <h1 className="serif article-title">{title}</h1>
      <ShareButtons url={`${SITE_URL}${path}`} path={path} title={title} />
      <div className="article-media">{hero}</div>
      <p className="article-summary">{summary}</p>
      <div className="article-body">
        {body.map((t) => (t.startsWith("## ") ? <h2 key={t} className="article-h">{t.slice(3)}</h2> : <p key={t}>{t}</p>))}
      </div>
    </article>
  );
}
