"use client";

import { useEffect, useState } from "react";
import { SocialIcon } from "./SocialLinks";

/** Copy link, share on X, share on LinkedIn. `url` is the absolute address; it is replaced by the live origin once mounted. */
export function ShareButtons({ url, path, title }: { url: string; path: string; title: string }) {
  const [href, setHref] = useState(url);
  const [copied, setCopied] = useState(false);

  useEffect(() => setHref(`${window.location.origin}${path}`), [path]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(href);
    } catch {
      const t = document.createElement("textarea");
      t.value = href;
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const x = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(href)}`;
  const li = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(href)}`;

  return (
    <div className="share" role="group" aria-label="Share">
      <span className="label">Share</span>
      <button type="button" onClick={copy} aria-label="Copy link" title="Copy link">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
          <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1" />
        </svg>
      </button>
      <a href={x} target="_blank" rel="noopener noreferrer" aria-label="Share on X" title="Share on X"><SocialIcon name="x" /></a>
      <a href={li} target="_blank" rel="noopener noreferrer" aria-label="Share on LinkedIn" title="Share on LinkedIn"><SocialIcon name="linkedin" /></a>
      <span className="share-note" role="status" aria-live="polite">{copied ? "Link copied" : ""}</span>
    </div>
  );
}
