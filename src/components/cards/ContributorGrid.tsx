"use client";

import { useCallback, useState, type CSSProperties } from "react";
import type { Contributor } from "@/lib/github";
import { ContributorBadge, tierFor } from "./ContributorBadge";
import { ContributorModal } from "./ContributorModal";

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
export function ContributorGrid({ people, total, logo }: { people: Contributor[]; total: number; logo: string }) {
  const [open, setOpen] = useState<Contributor | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const shown = new Map(ORDER.slice(0, people.length).map((s, i) => [s, people[i]]));
  return (
    <div className="cwrap">
      <div className="cgrid" role="group" aria-label="GitHub contributors">
        {SLOTS.map((s) => {
          const p = shown.get(s);
          if (s === CENTER)
            return (
              <span key="logo" className="ctile ctile-logo" style={pos(s)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logo} alt="Tensact Labs" />
              </span>
            );
          if (!p) return <span key={`${s.x}:${s.y}`} className="ctile ctile-empty" style={{ ...pos(s), opacity: Math.max(0.3, 1 - (s.d - 1.2) / 3) }} aria-hidden="true" />;
          return (
            <button key={p.login} type="button" className="ctile ctile-person" style={pos(s)} onClick={() => setOpen(p)} aria-haspopup="dialog" aria-label={`${p.login}: ${p.contributions} contribution${p.contributions === 1 ? "" : "s"}. Show details`} title={`${p.login} · ${p.contributions} contribution${p.contributions === 1 ? "" : "s"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.avatar} alt={p.login} loading="lazy" width="112" height="112" />
              {(() => { const t = tierFor(p.contributions); return t ? <ContributorBadge tier={t.tier} size={22} className="ctile-badge" /> : null; })()}
            </button>
          );
        })}
        <ContributorModal person={open} onClose={close} />
      </div>
      <ul className="clegend">
        <li><i />{total > 0 ? `${total} contributor${total === 1 ? "" : "s"}` : "Be the first contributor"}</li>
        {total > ORDER.length && <li><i className="lite" />+{total - Math.min(people.length, ORDER.length)} more on GitHub</li>}
      </ul>
    </div>
  );
}
