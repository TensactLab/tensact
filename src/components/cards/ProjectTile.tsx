import Link from "next/link";

export interface ProjectItem { slug: string; title: string; logo: string }

/** A project: its logo and name. */
export function ProjectTile({ p }: { p: ProjectItem }) {
  return (
    <Link className="tile" href={`/projects/${p.slug}`}>
      <span className="tile-logo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.logo} alt="" loading="lazy" />
      </span>
      <span className="tile-name">{p.title}</span>
    </Link>
  );
}
