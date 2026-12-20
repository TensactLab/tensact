import { SocialLinks } from "@/components/ui/SocialLinks";
import { getSiteSettings } from "@/lib/data";

export async function ContactSection() {
  const s = await getSiteSettings();
  return (
    <section className="sec" id="contact">
      <p className="label">Contact</p>
      <h2 className="serif h2">Find us <em>online.</em></h2>
      <p className="lede"><a href={`mailto:${s.contactEmail}`}>{s.contactEmail}</a></p>
      <div className="contact-socials">
        <SocialLinks items={s.socials} label="Tensact Labs on social media" />
      </div>
    </section>
  );
}
