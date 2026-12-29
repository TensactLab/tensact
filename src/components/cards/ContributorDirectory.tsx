"use client";

import { compact } from "@/lib/format";

import { useCallback, useState } from "react";
import type { Contributor } from "@/lib/github";
import { ContributorBadge, tierFor } from "./ContributorBadge";
import { ContributorModal } from "./ContributorModal";

/** Every contributor as a small avatar tile with name and count. Choosing one opens the details over a blurred page. */
export function ContributorDirectory({ people }: { people: Contributor[] }) {
  const [open, setOpen] = useState<Contributor | null>(null);
  const close = useCallback(() => setOpen(null), []);
  return (
    <>
      <ul className="cdir">
        {people.map((p) => (
          <li key={p.login}>
            <button type="button" onClick={() => setOpen(p)} aria-haspopup="dialog" aria-label={`${p.login}: ${p.contributions} contributions. Show details`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.avatar} alt="" width="56" height="56" loading="lazy" />
              <span><strong><b>{p.login}</b>{(() => { const t = tierFor(p.contributions); return t ? <ContributorBadge tier={t.tier} size={16} /> : null; })()}</strong><em>{compact(p.contributions)} contribution{p.contributions === 1 ? "" : "s"}</em></span>
            </button>
          </li>
        ))}
      </ul>
      <ContributorModal person={open} onClose={close} />
    </>
  );
}
