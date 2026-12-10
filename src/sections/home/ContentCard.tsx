import Link from "next/link";

export function ContentCard({ title, href, cta, items }: { title: string; href: string; cta: string; items: { key: string; title: string }[] }) {
  return (
    <div className="card">
      <h3 className="serif card-h">{title}</h3>
      <Link href={href} className="btn full">{cta}</Link>
      <ul className="rows">
        {items.map((e) => (
          <li key={e.key}>
            <Link href={href}>
              <span>{e.title}</span>
              <span aria-hidden="true">→</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
