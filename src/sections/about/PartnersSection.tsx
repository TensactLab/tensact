import Link from "next/link";
import { Heading } from "@/components/ui/Heading";
import { getPartners } from "@/lib/data";
import { sanityImage } from "@/sanity/fetch";

export async function PartnersSection() {
  const partners = await getPartners();
  if (!partners.length) return null;
  return (
    <section className="sec" id="partners">
      <p className="label">Partners</p>
      <Heading title="Partners and" accent="collaborators." />
      <ul className="partner-grid">
        {partners.map((p) => (
          <li key={p.slug}>
            {p.url ? <a href={p.url} target="_blank" rel="noopener noreferrer">{logo(p)}</a> : logo(p)}
          </li>
        ))}
      </ul>
      <Link href="/partners" className="more-link">All partners and collaborators</Link>
    </section>
  );
}

function logo(p: { name: string; logo?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return p.logo ? <img src={sanityImage(p.logo, 360)} alt={p.name} height={34} loading="lazy" /> : <span className="wordmark">{p.name}</span>;
}
