import type { Metadata } from "next";
import Link from "next/link";
import { CollaboratorDirectory } from "@/components/partners/CollaboratorDirectory";
import { PageHeader } from "@/components/ui/PageHeader";
import { getCollaboratorGroups, getPartners } from "@/lib/data";
import { sanityImage } from "@/sanity/fetch";

export const metadata: Metadata = { title: "Partners and collaborators", description: "The organisations we partner with and the collaborators we work alongside." };

export default async function PartnersPage() {
  const [partners, groups] = await Promise.all([getPartners(), getCollaboratorGroups()]);
  return (
    <>
      <PageHeader label="Partners" title="Partners and collaborators." intro="The organisations that support our work, and the collaborators we build and publish with." />
      {partners.length > 0 && (
        <section className="sec left pt-partners" id="partners">
          <h2 className="serif h2">Our <em>partners.</em></h2>
          <ul className="pt-pgrid">
            {partners.map((p) => {
              const inner = (
                <>
                  <span className="pt-plogo">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {p.logo ? <img src={sanityImage(p.logo, 480)} alt="" loading="lazy" /> : <b aria-hidden="true">{p.name.slice(0, 2).toUpperCase()}</b>}
                  </span>
                  <strong>{p.name}</strong>
                </>
              );
              return <li key={p.slug}>{p.url ? <a href={p.url} target="_blank" rel="noopener noreferrer">{inner}</a> : <div>{inner}</div>}</li>;
            })}
          </ul>
        </section>
      )}
      <section className="sec left" id="collaborators">
        <h2 className="serif h2">Our <em>collaborators.</em></h2>
        <CollaboratorDirectory groups={groups} />
      </section>
      <section className="sec left">
        <p className="lede left">Looking for something else? <Link href="/contact">Contact us</Link>.</p>
      </section>
    </>
  );
}
