"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    turnstile?: { render: (el: HTMLElement, o: Record<string, unknown>) => string; reset: (el: HTMLElement | string) => void; remove: (id: string) => void };
    __tsReady?: Promise<void>;
  }
}

const SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

function loadScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  window.__tsReady ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SRC; s.async = true; s.defer = true;
    s.onload = () => resolve();
    s.onerror = () => { window.__tsReady = undefined; reject(new Error("Turnstile failed to load")); };
    document.head.appendChild(s);
  });
  return window.__tsReady;
}

/**
 * Cloudflare Turnstile check. Mount it only when the visitor presses send: it then appears under the form and, as soon as it
 * is passed, submits the form again on its own. Cloudflare adds a hidden "cf-turnstile-response" field to that form, which
 * the server verifies (src/lib/turnstile.ts). Unmount it after each attempt (tokens work once).
 */
export function Turnstile() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !SITE_KEY) return;
    let id: string | undefined;
    let cancelled = false;
    loadScript().then(() => {
      if (cancelled || !window.turnstile || id) return;
      id = window.turnstile.render(el, {
        sitekey: SITE_KEY, theme: "light", size: "flexible", appearance: "always",
        callback: () => el.closest("form")?.requestSubmit(),
      });
    }).catch(() => undefined);
    return () => { cancelled = true; if (id) window.turnstile?.remove(id); };
  }, []);
  if (!SITE_KEY) return null;
  return <div ref={ref} className="cf-ts" />;
}

/** True when the visitor has passed the check in this form. */
export const turnstileToken = (form: HTMLFormElement): boolean => {
  if (!SITE_KEY) return true; // not configured: the server decides (it refuses in production)
  return Boolean((new FormData(form).get("cf-turnstile-response") as string | null)?.length);
};
