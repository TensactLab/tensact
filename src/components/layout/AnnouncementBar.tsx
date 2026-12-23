"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Announcement } from "@/lib/data/types";

/** Rounded announcement box. Sits under the header on desktop and at the bottom of the screen on mobile. Dismissing hides it for the rest of the visit. */
export function AnnouncementBar({ a }: { a: Announcement }) {
  const key = `ann:${a.text}`;
  const reduce = useReducedMotion();
  const [show, setShow] = useState(false);
  useEffect(() => {
    try { setShow(!a.enabled ? false : sessionStorage.getItem(key) !== "1"); } catch { setShow(a.enabled); }
  }, [a.enabled, key]);
  const external = /^https?:\/\//.test(a.href);
  const dismiss = () => { setShow(false); try { sessionStorage.setItem(key, "1"); } catch { /* ignore */ } };
  return (
    <AnimatePresence>
      {show && a.text && (
        <div className="ann-slot">
          <motion.div
            className="ann-bar"
            role="region"
            aria-label="Announcement"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1], delay: 0.6 }}
          >
            {a.images && a.images.length > 0 && (
              <span className="ann-imgs" aria-hidden="true">
                {a.images.slice(0, 3).map((src) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={src} src={src} alt="" width="24" height="24" />
                ))}
              </span>
            )}
            <span className="ann-text">{a.text}</span>
            {a.href && (external
              ? <a className="ann-link" href={a.href} target="_blank" rel="noopener noreferrer">{a.linkLabel}</a>
              : <Link className="ann-link" href={a.href}>{a.linkLabel}</Link>)}
            <button type="button" className="ann-x" aria-label="Dismiss announcement" onClick={dismiss}>×</button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
