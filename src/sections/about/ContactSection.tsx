import { SocialLinks } from "@/components/ui/SocialLinks";
import { SOCIALS } from "@/config/site";

export function ContactSection() {
  return (
    <section className="sec" id="contact">
      <p className="label">Contact</p>
      <h2 className="serif h2">Find us online</h2>
      <div className="contact-socials">
        <SocialLinks items={SOCIALS} label="Tensact Labs on social media" />
      </div>
    </section>
  );
}
