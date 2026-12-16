"use client";

import { useId, useState } from "react";
import { NewsCard, type NewsItem } from "@/components/cards/NewsCard";
import { PaperCard, type PaperItem } from "@/components/cards/PaperCard";

type Props =
  | { kind: "papers"; items: PaperItem[]; label: string }
  | { kind: "news"; items: NewsItem[]; label: string };

/** Search box plus a card grid. Filters by title, summary, topic and date as you type. */
export function SearchableGrid(props: Props) {
  const [q, setQ] = useState("");
  const id = useId();
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const match = (...fields: string[]) => {
    const hay = fields.join(" ").toLowerCase();
    return terms.every((t) => hay.includes(t));
  };
  const papers = props.kind === "papers" ? props.items.filter((p) => match(p.title, p.summary, p.area, p.date)) : [];
  const news = props.kind === "news" ? props.items.filter((p) => match(p.title, p.summary, p.category, p.date)) : [];
  const count = props.kind === "papers" ? papers.length : news.length;

  return (
    <>
      <div className="search">
        <label htmlFor={id} className="sr-only">{props.label}</label>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
        <input id={id} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={props.label} autoComplete="off" />
      </div>
      <p className="search-status" role="status" aria-live="polite">{terms.length ? `${count} result${count === 1 ? "" : "s"}` : ""}</p>
      {count === 0 ? (
        <p className="empty">Nothing matches “{q}”. Try a different word.</p>
      ) : (
        <div className={`card-grid ${props.kind}`}>
          {props.kind === "papers" ? papers.map((p) => <PaperCard key={p.slug} p={p} />) : news.map((p) => <NewsCard key={p.slug} p={p} />)}
        </div>
      )}
    </>
  );
}
