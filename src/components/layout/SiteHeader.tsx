"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { NAV_LINKS, SOCIALS } from "@/config/site";
import type { Video } from "@/lib/youtube";
import { Logo } from "./Logo";
import { MenuVideos } from "./MenuVideos";

/** Floating, rounded header. On mobile the menu opens as a plain full-page overlay. */
export function SiteHeader({ videos }: { videos: Video[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const current = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const close = () => setOpen(false);

  return (
    <header className="site-header">
      <div className="site-header-bar">
        <Logo onClick={close} />
        <nav aria-label="Primary" className="site-nav">
          <ul>
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} aria-current={current(l.href) ? "page" : undefined}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="site-header-actions">
          <Link href="/about#contact" className="btn btn-sm header-cta">Contact</Link>
          <button type="button" className="menu-btn" aria-expanded={open} aria-controls="menu-overlay" onClick={() => setOpen((o) => !o)}>
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      {open && (
        <div id="menu-overlay" className="menu-overlay" role="dialog" aria-modal="true" aria-label="Menu">
          <nav aria-label="Mobile">
            <ul>
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="mo-link" aria-current={current(l.href) ? "page" : undefined} onClick={close}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <MenuVideos videos={videos} />
          <div className="mo-foot">
            <Link href="/about#contact" className="btn full" onClick={close}>Contact</Link>
            <SocialLinks items={SOCIALS} label="Tensact Labs on social media" />
          </div>
        </div>
      )}
    </header>
  );
}
