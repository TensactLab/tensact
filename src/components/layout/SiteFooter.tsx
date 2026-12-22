import Link from "next/link";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { getSiteSettings } from "@/lib/data";
import { CookieSettingsButton } from "./ConsentBanner";
import { Logo } from "./Logo";

export async function SiteFooter() {
  const s = await getSiteSettings();
  return (
    <footer className="foot">
      <div className="foot-grid">
        <div className="foot-brand">
          <Logo />
          <p className="foot-note">{s.footerBlurb}</p>
        </div>
        <div>
          <p className="label">Explore</p>
          <ul>
            <li><Link href="/research">Research papers</Link></li>
            <li><Link href="/projects">Project showcase</Link></li>
            <li><Link href="/news">News</Link></li>
            <li><Link href="/contributors">Contributors</Link></li>
            <li><Link href="/careers">Careers</Link></li>
          </ul>
        </div>
        <div>
          <p className="label">Company</p>
          <ul>
            <li><Link href="/about">About</Link></li>
            <li><Link href="/about#team">Team</Link></li>
            <li><Link href="/about#partners">Partners</Link></li>
          </ul>
        </div>
        <div>
          <p className="label">Contact</p>
          <ul>
            <li><a href="/contact">Contact</a></li>
            <li><a href={`mailto:${s.contactEmail}`}>{s.contactEmail}</a></li>
          </ul>
          <SocialLinks items={s.socials} label="Tensact Labs on social media" />
        </div>
      </div>
      <div className="foot-bar">
        <p>{s.disclaimer}</p>
        <div className="foot-legal">
          <p>© {new Date().getFullYear()} {s.name}. All rights reserved.</p>
          <ul>
            <li><Link href="/privacy">Privacy</Link></li>
            <li><Link href="/terms">Terms</Link></li>
            <li><Link href="/cookies">Cookies</Link></li>
            <li><CookieSettingsButton /></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
