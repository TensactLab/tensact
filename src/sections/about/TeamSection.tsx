import { SocialLinks, type SocialItem } from "@/components/ui/SocialLinks";
import { getTeam } from "@/lib/data";
import { sanityImage } from "@/sanity/fetch";

export async function TeamSection() {
  const team = await getTeam();
  return (
    <section className="sec" id="team">
      <p className="label">Who we are</p>
      <h2 className="serif h2">The people behind Tensact Labs</h2>
      <p className="lede">Engineers and researchers who believe meaningful innovation begins with understanding how things work.</p>
      <div className="team-grid">
        {team.map((m) => {
          const links: SocialItem[] = [
            ...(m.linkedin ? [{ label: `${m.name} on LinkedIn`, href: m.linkedin, icon: "linkedin" as const }] : []),
            ...(m.x ? [{ label: `${m.name} on X`, href: m.x, icon: "x" as const }] : []),
          ];
          return (
            <article key={m.slug} className="member">
              <div className="member-photo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={sanityImage(m.photo, 800)} alt={m.name} width={800} height={1000} loading="lazy" />
              </div>
              <div className="member-body">
                <h3 className="serif">{m.name}</h3>
                <p className="member-role">{m.role}</p>
                <p className="member-bio">{m.bio}</p>
                <SocialLinks items={links} label={`${m.name} on social media`} labeled={false} />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
