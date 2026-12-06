import Link from "next/link";
import { cols } from "@/lib/ui";

export function Footer() {
  return (
    <footer>
      <div className="strip" aria-hidden="true" />
      <div className="cells foot" style={cols(2, 4)}>
        <div>
          <Link href="/" className="logo">Tensact Lab</Link>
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
            <li><Link href="/blog">Blog</Link></li>
          </ul>
        </div>
        <div>
          <p className="label">Contact</p>
          <ul>
            <li><Link href="/about#contact">Contact details to be announced</Link></li>
          </ul>
        </div>
      </div>
      <div className="foot-bar">© {new Date().getFullYear()} Tensact Labs. All rights reserved.</div>
    </footer>
  );
}
