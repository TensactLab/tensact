"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { Video } from "@/lib/youtube";

const SPRING = { type: "spring", stiffness: 260, damping: 30, mass: 0.9 } as const;
const thumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

/**
 * Playable channel videos. Tap one and it zooms out of its place into a large player and starts playing, while the others
 * shrink into a small strip beneath it. Tap another to switch, or close to bring the full row back.
 */
export function VideoGallery({ videos, variant = "section" }: { videos: Video[]; variant?: "section" | "menu" }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const reduce = useReducedMotion();
  const active = videos.find((v) => v.id === activeId) ?? null;
  const t = reduce ? { duration: 0 } : SPRING;

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setActiveId(null); setReady(false); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  const pick = (id: string) => { setReady(Boolean(reduce)); setActiveId(id); };

  return (
    <div className={`vg vg-${variant}${active ? " is-playing" : ""}`}>
      <AnimatePresence initial={false}>
        {active && (
          <motion.div key="player" layoutId={`vg-${variant}-${active.id}`} className="vg-player" transition={t} onLayoutAnimationComplete={() => setReady(true)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="vg-poster" src={thumb(active.id)} alt="" />
            {ready && (
              <iframe
                key={active.id}
                src={`https://www.youtube-nocookie.com/embed/${active.id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
                title={active.title}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
              />
            )}
            <button type="button" className="vg-close" onClick={() => { setActiveId(null); setReady(false); }} aria-label="Close video">Close</button>
          </motion.div>
        )}
      </AnimatePresence>
      {active && <p className="vg-now">{active.title}</p>}

      <motion.ul layout transition={t} className="vg-list">
        {videos.filter((v) => v.id !== activeId).map((v) => (
          <motion.li layout transition={t} key={v.id}>
            <button type="button" className="vg-card" onClick={() => pick(v.id)} aria-label={`Play ${v.title}`}>
              <motion.span layoutId={`vg-${variant}-${v.id}`} transition={t} className="vg-thumb">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumb(v.id)} alt="" loading="lazy" />
                <span className="vg-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M8 5v14l11-7z" /></svg></span>
              </motion.span>
              <span className="vg-title">{v.title}</span>
            </button>
          </motion.li>
        ))}
      </motion.ul>
    </div>
  );
}
