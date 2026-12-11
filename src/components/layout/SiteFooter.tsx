import Link from "next/link";
import { SITE } from "@/config/site";
import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="foot">
      <div className="foot-grid">
        <div>
          <Logo />
          <p className="foot-note">Research. Engineering. Innovation.</p>
        </div>
        <div>
          <p className="label">Explore</p>
          <ul>
            <li><Link href="/research">Research papers</Link></li>
            <li><Link href="/projects">Project showcase</Link></li>
          </ul>
        </div>
        <div>
          <p className="label">Company</p>
          <ul>
            <li><Link href="/about">About</Link></li>
            <li><Link href="/news">News</Link></li>
          </ul>
        </div>
        <div>
          <p className="label">Contact</p>
          <ul>
            <li><Link href="/about#contact">Contact details to be announced</Link></li>
          </ul>
        </div>
      </div>
      <p className="foot-bar">© {new Date().getFullYear()} {SITE.name}. All rights reserved.</p>
    </footer>
  );
}
