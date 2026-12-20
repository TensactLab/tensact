"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

const KEY = "tensact-consent";
export const OPEN_EVENT = "tensact:open-consent";
export const CHANGE_EVENT = "tensact:consent-change";

export interface Consent { v: 1; analytics: boolean; at: string }

/** Reads the saved choice, or null if the visitor has not chosen yet. */
export function readConsent(): Consent | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Consent) : null;
  } catch {
    return null;
  }
}

function save(analytics: boolean) {
  const c: Consent = { v: 1, analytics, at: new Date().toISOString() };
  try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* storage blocked: the choice lasts for this page view */ }
  // A first-party cookie as well, so the choice can be read on the server later if needed.
  document.cookie = `${KEY}=${analytics ? "all" : "essential"}; max-age=31536000; path=/; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: c }));
}

/** Agreement and cookie box. Shown on the first visit and again when "Cookie settings" is chosen in the footer. */
export function ConsentBanner() {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(readConsent() === null);
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, reopen);
    return () => window.removeEventListener(OPEN_EVENT, reopen);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.consent = open ? "pending" : "done";
  }, [open]);

  const choose = useCallback((analytics: boolean) => { save(analytics); setOpen(false); }, []);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="consent"
          role="dialog"
          aria-labelledby="consent-title"
          aria-describedby="consent-text"
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1], delay: 0.4 }}
        >
          <h2 id="consent-title" className="serif">Before you continue</h2>
          <p id="consent-text">
            By using this site you agree to our <Link href="/terms">Terms of use</Link> and <Link href="/privacy">Privacy policy</Link>.
            We use essential cookies to make the site work and, if you allow it, analytics cookies to learn which pages are useful. See the <Link href="/cookies">Cookie policy</Link>.
          </p>
          <div className="consent-actions">
            <button type="button" className="btn" onClick={() => choose(true)}>Accept all</button>
            <button type="button" className="btn ghost" onClick={() => choose(false)}>Essential only</button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Footer link that reopens the box. */
export function CookieSettingsButton() {
  return (
    <button type="button" className="link-btn" onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}>Cookie settings</button>
  );
}
