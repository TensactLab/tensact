import Link from "next/link";
import { sanityImage } from "@/sanity/fetch";
import { getPartners } from "@/lib/data";

/** Slowly scrolling row of partner logos (a wordmark is shown when a partner has no logo). */
export async function PartnerStrip({ label }: { label: string }) {
  const partners = await getPartners();
  if (!partners.length) return null;
  const items = (suffix: string) =>
    partners.map((p) => {
      const inner = p.logo
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={sanityImage(p.logo, 320)} alt={suffix ? "" : p.name} height={30} />
        : <span className="wordmark">{p.name}</span>;
      return <li key={`${p.slug}${suffix}`}>{p.url ? <a href={p.url} target="_blank" rel="noopener noreferrer" tabIndex={suffix ? -1 : undefined}>{inner}</a> : inner}</li>;
    });
  return (
    <div className="partner-strip">
      <p className="label">{label}</p>
      <div className="marquee">
        <ul className="marquee-track">{items("")}</ul>
        <ul className="marquee-track" aria-hidden="true">{items("-b")}</ul>
      </div>
      <Link href="/about#partners" className="strip-link">Show all partners</Link>
    </div>
  );
}
