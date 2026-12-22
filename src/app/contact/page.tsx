import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { getContactPage, getSiteSettings } from "@/lib/data";
import { ContactForm } from "@/sections/contact/ContactForm";

export const metadata: Metadata = { title: "Contact", description: "Write to the Tensact Labs team." };

export default async function ContactPage() {
  const [c, s] = await Promise.all([getContactPage(), getSiteSettings()]);
  return (
    <>
      <PageHeader label="Contact" title={c.title} intro={c.intro} scene="network" seed={5} />
      <section className="sec left contact-grid">
        <aside className="contact-side">
          <div><p className="label">Email</p><p><a href={`mailto:${s.contactEmail}`}>{s.contactEmail}</a></p></div>
          <div><p className="label">Location</p><p>{c.location}</p></div>
          <div><p className="label">Elsewhere</p><SocialLinks items={s.socials} label="Tensact Labs on social media" /></div>
        </aside>
        <div className="contact-main"><ContactForm topics={c.topics} note={c.responseNote} email={s.contactEmail} /></div>
      </section>
    </>
  );
}
