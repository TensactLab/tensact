"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { NAV_LINKS } from "@/config/site";
import type { Social } from "@/lib/data/types";
import type { Video } from "@/lib/youtube";
import { CookieSettingsButton } from "./ConsentBanner";
import { Logo } from "./Logo";
import { MenuVideos } from "./MenuVideos";

/** Plain top bar: logo, links and a contact button. On mobile, "Menu" opens a full-page overlay with the latest videos. */
export function SiteHeader({ videos, socials }: { videos: Video[]; socials: Social[] }) {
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
    <header className="site-header" data-open={open}>
      <div className="site-header-bar">
        <Logo onClick={close} />
        <nav aria-label="Primary" className="site-nav">
          <ul>
            {NAV_LINKS.filter((l) => l.href !== "/").map((l) => (
              <li key={l.href}>
                <Link href={l.href} aria-current={current(l.href) ? "page" : undefined}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="site-header-actions">
          <Link href="/contact" className="btn btn-sm header-cta">Contact us</Link>
          <button type="button" className="menu-btn" aria-expanded={open} aria-controls="menu-overlay" onClick={() => setOpen((o) => !o)}>
            {open ? "Close" : "Menu"} <span aria-hidden="true">{open ? "−" : "+"}</span>
          </button>
        </div>
      </div>
      {open && (
        <motion.div id="menu-overlay" className="menu-overlay" role="dialog" aria-modal="true" aria-label="Menu" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}>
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
            <Link href="/contact" className="btn full" onClick={close}>Contact us</Link>
            <SocialLinks items={socials} label="Tensact Labs on social media" />
            <ul className="mo-legal">
              <li><Link href="/privacy" onClick={close}>Privacy</Link></li>
              <li><Link href="/terms" onClick={close}>Terms</Link></li>
              <li><Link href="/cookies" onClick={close}>Cookies</Link></li>
              <li><CookieSettingsButton /></li>
            </ul>
          </div>
        </motion.div>
      )}
    </header>
  );
}
