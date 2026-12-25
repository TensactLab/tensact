import type { Metadata } from "next";
import { CollaboratorDirectory } from "@/components/partners/CollaboratorDirectory";
import { getCollaboratorGroups, getPartners } from "@/lib/data";
import { sanityImage } from "@/sanity/fetch";

export const metadata: Metadata = { title: "Partners and collaborators", description: "The organisations that support our work and the collaborators we build and publish with." };

const host = (u?: string) => (u ? u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, "") : "");

export default async function PartnersPage() {
  const [partners, groups] = await Promise.all([getPartners(), getCollaboratorGroups()]);
  return (
    <>
      <div className="band pt-top"><div className="pt-top-in"><span>Partners</span></div></div>
      <section className="pt-intro">
        <h1 className="serif">Supported by our <em>partners.</em></h1>
        <p>Organisations across technology and research support our work, alongside the collaborators we build and publish with.</p>
      </section>
      <div className="band page-band pt-wave" aria-hidden="true" />
      {partners.length > 0 && (
        <section className="pt-anchor" id="partners" aria-labelledby="pt-anchor-title">
          <h2 id="pt-anchor-title" className="serif">Our <em>partners.</em></h2>
          <ul>
            {partners.map((p) => {
              const inner = (
                <>
                  <span className="pt-tile">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {p.logo ? <img src={sanityImage(p.logo, 480)} alt="" loading="lazy" /> : <b aria-hidden="true">{p.name.slice(0, 2).toUpperCase()}</b>}
                  </span>
                  <span className="pt-atext"><strong>{p.name}</strong>{p.url && <small>{host(p.url)}</small>}</span>
                </>
              );
              return <li key={p.slug}>{p.url ? <a href={p.url} target="_blank" rel="noopener noreferrer">{inner}</a> : <div>{inner}</div>}</li>;
            })}
          </ul>
        </section>
      )}
      <section className="pt-collab" id="collaborators">
        <h2 className="serif">Our <em>collaborators.</em></h2>
        <CollaboratorDirectory groups={groups} />
      </section>
    </>
  );
}
