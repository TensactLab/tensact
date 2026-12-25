"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Collaborator, CollaboratorGroup } from "@/lib/data/types";
import { sanityImage } from "@/sanity/fetch";

const host = (u?: string) => (u ? u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, "") : "");
const initials = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

function Card({ c }: { c: Collaborator }) {
  return (
    <li className="pt-card">
      <span className="pt-logo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {c.logo ? <img src={sanityImage(c.logo, 480)} alt="" loading="lazy" /> : <b aria-hidden="true">{initials(c.name)}</b>}
      </span>
      <span className="pt-body">
        <strong>{c.name}</strong>
        {c.description && <span className="pt-desc">{c.description}</span>}
        {c.tags && c.tags.length > 0 && (
          <span className="pt-tags"><small>Works with</small>{c.tags.map((t) => <i key={t}>{t}</i>)}</span>
        )}
        {c.url && <a className="pt-link" href={c.url} target="_blank" rel="noopener noreferrer">{host(c.url)}</a>}
      </span>
    </li>
  );
}

function Cta({ span }: { span: number }) {
  return (
    <li className={`pt-cta pt-span-${span}`}>
      <span><strong>Working with us?</strong><span>Join these organisations as a collaborator.</span></span>
      <Link href="/partners/apply" className="btn">Become a collaborator</Link>
    </li>
  );
}

/** Collaborators by category in a hairline grid, with search. The "become a collaborator" tile fills the gap at the end of a row. */
export function CollaboratorDirectory({ groups }: { groups: CollaboratorGroup[] }) {
  const [q, setQ] = useState("");
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return groups;
    return groups.map((g) => ({ ...g, items: g.items.filter((c) => `${c.name} ${c.description} ${(c.tags ?? []).join(" ")} ${g.title}`.toLowerCase().includes(t)) })).filter((g) => g.items.length);
  }, [groups, q]);
  return (
    <div className="pt-dir">
      <p className="pt-count">Working with {total} collaborator{total === 1 ? "" : "s"}.</p>
      <label className="pt-search">
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" /><path d="m13 13 4 4" strokeLinecap="round" /></svg>
        <span className="sr">Search the collaborators</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the collaborators" autoComplete="off" />
      </label>
      {shown.length === 0 && <p className="pt-none">No collaborator matches that search.</p>}
      {shown.map((g, gi) => {
        const rest = (3 - (g.items.length % 3)) % 3;
        const last = gi === shown.length - 1;
        // The tile fills the gap in the last row; a group that ends on a full row gets a full-width tile only at the very end.
        const cta = rest > 0 ? rest : last ? 3 : 0;
        return (
          <section key={g.title} className="pt-group" aria-label={g.title}>
            <h3>{g.title}</h3>
            <ul className="pt-grid">
              {g.items.map((c) => <Card key={c.slug} c={c} />)}
              {cta > 0 && <Cta span={cta} />}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
