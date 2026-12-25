"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { CollaboratorGroup } from "@/lib/data/types";
import { sanityImage } from "@/sanity/fetch";

const host = (u?: string) => (u ? u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, "") : "");
const initials = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

/** Collaborators by category, with a search box. Logos are shown in full colour. */
export function CollaboratorDirectory({ groups }: { groups: CollaboratorGroup[] }) {
  const [q, setQ] = useState("");
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return groups;
    return groups.map((g) => ({ ...g, items: g.items.filter((c) => `${c.name} ${c.description} ${g.title}`.toLowerCase().includes(t)) })).filter((g) => g.items.length);
  }, [groups, q]);
  return (
    <div className="pt-dir">
      <p className="pt-count">Working with {total} collaborator{total === 1 ? "" : "s"}.</p>
      <label className="pt-search">
        <span className="sr">Search the collaborators</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the collaborators" autoComplete="off" />
      </label>
      {shown.length === 0 && <p className="pt-none">No collaborator matches that search.</p>}
      {shown.map((g) => (
        <section key={g.title} className="pt-group" aria-label={g.title}>
          <h3>{g.title}</h3>
          <ul className="pt-grid">
            {g.items.map((c) => (
              <li key={c.slug} className="pt-card">
                <span className="pt-logo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {c.logo ? <img src={sanityImage(c.logo, 480)} alt="" loading="lazy" /> : <b aria-hidden="true">{initials(c.name)}</b>}
                </span>
                <span className="pt-body">
                  <strong>{c.name}</strong>
                  {c.description && <span>{c.description}</span>}
                  {c.url && <a href={c.url} target="_blank" rel="noopener noreferrer">{host(c.url)}</a>}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <div className="pt-cta">
        <div><strong>Not listed yet?</strong><span>Tell us what you do and how we could work together.</span></div>
        <Link href="/partners/apply" className="btn">Become a collaborator</Link>
      </div>
    </div>
  );
}
