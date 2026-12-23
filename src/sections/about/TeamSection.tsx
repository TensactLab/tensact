import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { getTeam } from "@/lib/data";
import { sanityImage } from "@/sanity/fetch";

/** The people behind the lab. Each person opens their own page with contact details and links. */
export async function TeamSection() {
  const team = await getTeam();
  return (
    <section className="sec left" id="team">
      <p className="label">Who we are</p>
      <h2 className="serif h2">The people behind <em>Tensact Labs.</em></h2>
      <p className="lede left">Engineers and researchers who believe meaningful innovation begins with understanding how things work. Select a person to see their details.</p>
      <ul className="team-grid">
        {team.map((m, i) => (
          <li key={m.slug} className="member">
            <Reveal y={20} delay={i * 0.06}>
              <Link href={`/team/${m.slug}`} className="member-link" aria-label={`${m.name}, ${m.role}. Open profile`}>
                <div className="member-head">
                  <div className="member-photo">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={sanityImage(m.photo, 800)} alt="" width={800} height={1000} loading="lazy" />
                  </div>
                  <div className="member-id">
                    <h3 className="serif">{m.name}</h3>
                    <p className="member-role">{m.role}</p>
                  </div>
                </div>
                <p className="member-bio">{m.bio}</p>
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
