"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Org, RepoInfo } from "@/lib/github";
import { RepoMeta } from "./RepoMeta";

/** The GitHub organisations whose repositories count towards the program, drawn on the same dark blur as contributor details. */
export function OrgsDialog({ open, orgs, repos, onClose }: { open: boolean; orgs: Org[]; repos: RepoInfo[]; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    const prevPad = document.body.style.paddingRight;
    const bar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (bar > 0) document.body.style.paddingRight = `${bar}px`;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => { document.body.style.overflow = prev; document.body.style.paddingRight = prevPad; document.removeEventListener("keydown", onKey); };
  }, [open, onClose]);
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="cm-backdrop" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
          <button ref={closeRef} type="button" className="cm-close" onClick={onClose}>Close</button>
          <div className="cm-scroll" onClick={onClose}>
          <motion.div className="cm co" role="dialog" aria-modal="true" aria-labelledby="co-title" onClick={(e) => e.stopPropagation()} initial={reduce ? false : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}>
            <p className="co-label">Repositories</p>
            <h3 id="co-title" className="co-title">
              {repos.length > 0
                ? `Contributions are counted across ${repos.length} public repositor${repos.length === 1 ? "y" : "ies"}`
                : `Contributions are counted across ${orgs.length} GitHub organisation${orgs.length === 1 ? "" : "s"}`}
            </h3>
            {repos.length > 0 ? (
              <ul className="co-list co-repos">
                {repos.map((r) => (
                  <li key={`${r.org}/${r.name}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={r.ownerAvatar} alt="" width="52" height="52" />
                    <div>
                      <a className="co-repo" href={r.url} target="_blank" rel="noopener noreferrer"><strong>{r.name}</strong><em>@{r.org}</em></a>
                      <p className="co-meta"><RepoMeta r={r} faces={4} /></p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="co-list">
                {orgs.map((o) => (
                  <li key={o.handle}>
                    <a href={o.url} target="_blank" rel="noopener noreferrer">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={o.avatar} alt="" width="52" height="52" />
                      <span><strong>{o.name}</strong><em>@{o.handle}</em></span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
