import Link from "next/link";
import { Heading } from "@/components/ui/Heading";
import { getHomePage, getSiteSettings } from "@/lib/data";
import { PartnerStrip } from "./PartnerStrip";

export async function Hero() {
  const [{ hero }, { announcement: a }] = await Promise.all([getHomePage(), getSiteSettings()]);
  const external = /^https?:\/\//.test(a.href);
  const pillInner = (
    <>
      <span className="pill-text">{a.text}</span>
      <span className="ann-badge">{a.badge}</span>
      <span className="pill-go">{a.linkLabel}</span>
    </>
  );
  return (
    <section className="hero">
      {a.enabled && a.text && (external
        ? <a className="pill-banner" href={a.href} target="_blank" rel="noopener noreferrer">{pillInner}</a>
        : <Link className="pill-banner" href={a.href}>{pillInner}</Link>)}
      <Heading as="h1" className="h1 hero-title" title={hero.title} accent={hero.accent} />
      <p className="hero-lede">{hero.text}</p>
      <div className="btns">
        <Link href={hero.ctaHref} className="btn">{hero.ctaLabel}</Link>
        <Link href={hero.secondaryHref} className="btn ghost">{hero.secondaryLabel}</Link>
      </div>
      <PartnerStrip label={hero.partnersLabel} />
    </section>
  );
}
