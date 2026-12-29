"use client";

import { compact } from "@/lib/format";
import { useCallback, useState, type CSSProperties } from "react";
import Link from "next/link";
import type { Contributor, Org, RepoInfo } from "@/lib/github";
import { ContributorModal } from "./ContributorModal";
import { OrgsDialog } from "./OrgsDialog";

/** Seven rows of rounded tiles, offset like a honeycomb. The logo sits in the middle; people fill the tiles nearest to it. */
const ROWS = [4, 5, 4, 5, 4, 5, 4];
const MID = 3;

interface Slot { x: number; y: number; d: number }
const SLOTS: Slot[] = ROWS.flatMap((n, r) => Array.from({ length: n }, (_, i) => ({ x: i - (n - 1) / 2, y: r - MID, d: 0 }))).map((s) => ({ ...s, d: Math.hypot(s.x, s.y) }));
const CENTER = SLOTS.find((s) => s.x === 0 && s.y === 0)!;
/** Tiles in the order people fill them: closest to the logo first, upper-left first among equals. */
const ORDER = SLOTS.filter((s) => s !== CENTER).sort((a, b) => a.d - b.d || a.y - b.y || a.x - b.x);

const pos = (s: Slot) => ({ "--x": s.x, "--y": s.y }) as CSSProperties;

/** Honeycomb of contributor avatars. Choosing one opens its details over a blurred page. */
export function ContributorGrid({ people, total, logo, orgs, repos = [] }: { people: Contributor[]; total: number; logo: string; orgs: Org[]; repos?: RepoInfo[] }) {
  const [open, setOpen] = useState<Contributor | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const [showOrgs, setShowOrgs] = useState(false);
  const closeOrgs = useCallback(() => setShowOrgs(false), []);
  const shown = new Map(ORDER.slice(0, people.length).map((s, i) => [s, people[i]]));
  return (
    <div className="cwrap">
      <div className="cgrid" role="group" aria-label="GitHub contributors">
        {SLOTS.map((s) => {
          const p = shown.get(s);
          if (s === CENTER)
            return (
              <button key="logo" type="button" className="ctile ctile-logo" style={pos(s)} onClick={() => setShowOrgs(true)} aria-haspopup="dialog" aria-label="Show the repositories that receive contributions" title="Repositories">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logo} alt="" />
              </button>
            );
          if (!p) return <span key={`${s.x}:${s.y}`} className="ctile ctile-empty" style={{ ...pos(s), opacity: Math.max(0.3, 1 - (s.d - 1.2) / 3) }} aria-hidden="true" />;
          return (
            <button key={p.login} type="button" className="ctile ctile-person" style={pos(s)} onClick={() => setOpen(p)} aria-haspopup="dialog" aria-label={`${p.login}: ${p.contributions} contribution${p.contributions === 1 ? "" : "s"}. Show details`} title={`${p.login} · ${p.contributions} contribution${p.contributions === 1 ? "" : "s"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.avatar} alt={p.login} loading="lazy" width="112" height="112" />
            </button>
          );
        })}
        <ContributorModal person={open} onClose={close} />
        <OrgsDialog open={showOrgs} repos={repos} onClose={closeOrgs} />
      </div>
      <ul className="clegend">
        <li><i />{total > 0 ? `${compact(total)} contributor${total === 1 ? "" : "s"}` : "Be the first contributor"}</li>
        {total > ORDER.length && <li><i className="lite" /><Link href="/contributors">+{compact(total - Math.min(people.length, ORDER.length))} more</Link></li>}
      </ul>
    </div>
  );
}
