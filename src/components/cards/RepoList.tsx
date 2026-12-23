"use client";

import { useMemo, useState } from "react";
import type { Org, RepoInfo } from "@/lib/github";

const ago = (iso: string) => {
  const d = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 86400000));
  return d < 1 ? "today" : d < 31 ? `${d} day${d === 1 ? "" : "s"} ago` : d < 365 ? `${Math.round(d / 30)} months ago` : `${Math.round(d / 365)} year${Math.round(d / 365) === 1 ? "" : "s"} ago`;
};

/** Repositories across all organisations, with an organisation filter and a search box. Each one links to its open issues. */
export function RepoList({ repos, orgs }: { repos: RepoInfo[]; orgs: Org[] }) {
  const [org, setOrg] = useState("all");
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    const n = q.trim().toLowerCase();
    return repos.filter((r) => (org === "all" || r.org === org) && (!n || `${r.name} ${r.description} ${r.language} ${r.topics.join(" ")}`.toLowerCase().includes(n)));
  }, [repos, org, q]);
  const logo = (h: string) => orgs.find((o) => o.handle === h)?.avatar;
  return (
    <div className="rl">
      <div className="rl-bar">
        <div className="rl-chips" role="group" aria-label="Filter by organisation">
          <button type="button" aria-pressed={org === "all"} onClick={() => setOrg("all")}>All</button>
          {orgs.map((o) => <button key={o.handle} type="button" aria-pressed={org === o.handle} onClick={() => setOrg(o.handle)}>{o.name}</button>)}
        </div>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search projects" aria-label="Search projects" />
      </div>
      {shown.length === 0 ? (
        <p className="lede left">No projects match.</p>
      ) : (
        <ul className="rl-list">
          {shown.map((r) => (
            <li key={`${r.org}/${r.name}`}>
              <div className="rl-main">
                <p className="rl-org">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {logo(r.org) && <img src={logo(r.org)} alt="" width="18" height="18" />}{r.org}
                </p>
                <h3 className="serif"><a href={r.url} target="_blank" rel="noopener noreferrer">{r.name}</a></h3>
                {r.description && <p>{r.description}</p>}
                <p className="rl-meta">
                  {r.language && <span>{r.language}</span>}
                  <span>{r.stars} star{r.stars === 1 ? "" : "s"}</span>
                  <span>{r.contributors} contributor{r.contributors === 1 ? "" : "s"}</span>
                  <span>Updated {ago(r.pushed)}</span>
                </p>
              </div>
              <div className="rl-act">
                <a className="btn" href={`${r.url}/issues`} target="_blank" rel="noopener noreferrer">{r.issues > 0 ? `${r.issues} open issue${r.issues === 1 ? "" : "s"}` : "Contribute"}</a>
                <a className="btn ghost" href={r.url} target="_blank" rel="noopener noreferrer">Repository</a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
