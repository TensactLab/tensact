"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Announcement } from "@/lib/data/types";

/** Floating pill at the bottom of the screen. Dismissing hides it for the rest of the visit. */
export function AnnouncementBar({ a }: { a: Announcement }) {
  const key = `ann:${a.text}`;
  const [show, setShow] = useState(false);
  useEffect(() => {
    try { setShow(!a.enabled ? false : sessionStorage.getItem(key) !== "1"); } catch { setShow(a.enabled); }
  }, [a.enabled, key]);
  if (!show || !a.text) return null;
  const external = /^https?:\/\//.test(a.href);
  return (
    <div className="ann-bar" role="region" aria-label="Announcement">
      <span className="ann-text">{a.text}</span>
      <span className="ann-badge">{a.badge}</span>
      {a.href && (external
        ? <a className="ann-link" href={a.href} target="_blank" rel="noopener noreferrer">{a.linkLabel}</a>
        : <Link className="ann-link" href={a.href}>{a.linkLabel}</Link>)}
      <button type="button" className="ann-x" aria-label="Dismiss announcement" onClick={() => { setShow(false); try { sessionStorage.setItem(key, "1"); } catch { /* ignore */ } }}>×</button>
    </div>
  );
}
