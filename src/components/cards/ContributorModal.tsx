"use client";

import { compact } from "@/lib/format";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Contributor } from "@/lib/github";
import { ContributorBadge, nextTier, tierFor } from "./ContributorBadge";

interface Profile { name: string | null; bio: string | null; location: string | null; company: string | null; followers: number; public_repos: number }

const when = (iso: string) => (iso ? new Date(iso).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" }) : "");

/**
 * Details of one contributor, drawn straight onto a dark, blurred page (no box). The GitHub profile is read when it
 * opens; everything else is already on the page, so it still works if that request fails.
 */
export function ContributorModal({ person, onClose }: { person: Contributor | null; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [mounted, setMounted] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!person) return;
    setProfile(null);
    const ctl = new AbortController();
    fetch(`https://api.github.com/users/${person.login}`, { signal: ctl.signal, headers: { Accept: "application/vnd.github+json" } })
      .then((r) => (r.ok ? (r.json() as Promise<Profile>) : null))
      .then(setProfile)
      .catch(() => undefined);
    // Hiding the page scrollbar would widen the page behind the dialog and make it jump, so its width is kept.
    const prev = document.body.style.overflow;
    const prevPad = document.body.style.paddingRight;
    const bar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (bar > 0) document.body.style.paddingRight = `${bar}px`;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      ctl.abort();
      document.body.style.overflow = prev;
      document.body.style.paddingRight = prevPad;
      document.removeEventListener("keydown", onKey);
    };
  }, [person, onClose]);

  if (!mounted) return null;
  const tier = person && tierFor(person.contributions);
  const next = person && nextTier(person.contributions);
  const topRepo = person?.repos[0]?.contributions || 1;
  return createPortal(
    <AnimatePresence>
      {person && (
        <motion.div className="cm-backdrop" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
          {/* The close button is outside the animated and scrolling parts, so it stays exactly where it is. */}
          <button ref={closeRef} type="button" className="cm-close" onClick={onClose}>Close</button>
          <div className="cm-scroll" onClick={onClose}>
          <motion.div
            className="cm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cm-title"
            onClick={(e) => e.stopPropagation()}
            initial={reduce ? false : { opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <header className="cm-head">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={person.avatar} alt="" width={120} height={120} />
              <div>
                <h3 id="cm-title" className="cm-name">
                  <span>{profile?.name || person.login}</span>
                  {tier && <ContributorBadge tier={tier.tier} size={20} />}
                </h3>
                <a className="cm-handle" href={person.url} target="_blank" rel="noopener noreferrer">@{person.login}</a>
                <p className={`cm-meta${profile ? " on" : ""}`}>{profile ? [profile.location, profile.company].filter(Boolean).join("  /  ") : ""}</p>
              </div>
            </header>

            <p className={`cm-bio${profile ? " on" : ""}`}>{profile?.bio ?? ""}</p>

            <dl className="cm-stats">
              <div><dd>{compact(person.contributions)}</dd><dt>Contributions</dt></div>
              <div><dd>{compact(person.repos.length)}</dd><dt>Projects</dt></div>
              {person.privateCommits > 0 && <div><dd>{compact(person.privateCommits)}</dd><dt>Private commits</dt></div>}
              <div className={profile ? "on" : "wait"}><dd>{profile ? compact(profile.followers) : "0"}</dd><dt>Followers</dt></div>
              <div className={profile ? "on" : "wait"}><dd>{profile ? compact(profile.public_repos) : "0"}</dd><dt>Public repos</dt></div>
            </dl>

            <div className="cm-level">
              <p>{tier ? `${tier.name} badge earned` : "No badge yet"}{next ? `. ${compact(next.min - person.contributions)} more contribution${next.min - person.contributions === 1 ? "" : "s"} for ${next.name}.` : ". Top badge reached."}</p>
              {next && <span className="cm-meter"><i style={{ width: `${Math.min(100, (person.contributions / next.min) * 100)}%` }} /></span>}
            </div>

            <section className="cm-cols">
              <div>
                <h4>Where they contribute</h4>
                <ul className="cm-repos">
                  {person.repos.map((r) => (
                    <li key={`${r.org}/${r.name}`}>
                      <a href={r.url} target="_blank" rel="noopener noreferrer" title={`${r.org}/${r.name}`}>{r.name}</a>
                      <span>{compact(r.contributions)}</span>
                      <i style={{ width: `${(r.contributions / topRepo) * 100}%` }} />
                    </li>
                  ))}
                </ul>
              </div>
              {person.commits.length > 0 && (
                <div>
                  <h4>Recent commits</h4>
                  <ol className="cm-commits">
                    {person.commits.map((c, i) => c.private ? (
                      <li key={`private-${i}-${c.date}`}>
                        <b>Committed to a private repository</b>
                        <span>{when(c.date)}</span>
                      </li>
                    ) : (
                      <li key={`${c.repo}-${c.sha}`}>
                        <a href={c.url} target="_blank" rel="noopener noreferrer">{c.message || "(no message)"}</a>
                        <span>{c.org}/{c.repo}  /  {c.sha}  /  {when(c.date)}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </section>
          </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
