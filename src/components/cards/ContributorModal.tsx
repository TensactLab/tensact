"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Contributor } from "@/lib/github";

interface Profile { name: string | null; bio: string | null; location: string | null; company: string | null; followers: number; public_repos: number; created_at: string; blog: string | null }

const when = (iso: string) => (iso ? new Date(iso).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" }) : "");

/** Details of one contributor. The page behind is blurred. The profile is fetched from GitHub when the box opens, and the box works without it. */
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
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      ctl.abort();
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [person, onClose]);

  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {person && (
        <motion.div className="cm-backdrop" onClick={onClose} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
          <motion.div
            className="cm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cm-title"
            onClick={(e) => e.stopPropagation()}
            initial={reduce ? false : { opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <button ref={closeRef} type="button" className="cm-close" onClick={onClose} aria-label="Close">×</button>
            <header className="cm-head">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={person.avatar} alt="" width={72} height={72} />
              <div>
                <h3 id="cm-title" className="serif">{profile?.name || person.login}</h3>
                <a href={person.url} target="_blank" rel="noopener noreferrer">@{person.login} on GitHub ↗</a>
              </div>
            </header>
            {profile?.bio && <p className="cm-bio">{profile.bio}</p>}
            <dl className="cm-stats">
              <div><dt>Contributions</dt><dd>{person.contributions}</dd></div>
              <div><dt>Projects</dt><dd>{person.repos.length}</dd></div>
              {profile && <div><dt>Followers</dt><dd>{profile.followers}</dd></div>}
              {profile && <div><dt>Public repos</dt><dd>{profile.public_repos}</dd></div>}
            </dl>
            {profile && (profile.location || profile.company) && <p className="cm-meta">{[profile.location, profile.company].filter(Boolean).join(" · ")}</p>}

            <h4>Where they contribute</h4>
            <ul className="cm-repos">
              {person.repos.map((r) => (
                <li key={r.name}><a href={r.url} target="_blank" rel="noopener noreferrer">{r.name}</a><span>{r.contributions} commit{r.contributions === 1 ? "" : "s"}</span></li>
              ))}
            </ul>

            {person.commits.length > 0 && (
              <>
                <h4>Recent commits</h4>
                <ul className="cm-commits">
                  {person.commits.map((c) => (
                    <li key={`${c.repo}-${c.sha}`}>
                      <a href={c.url} target="_blank" rel="noopener noreferrer">{c.message || "(no message)"}</a>
                      <span>{c.repo} · {c.sha} · {when(c.date)}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
