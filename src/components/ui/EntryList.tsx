import type { Entry } from "@/lib/content";

export function EntryList({ items }: { items: Entry[] }) {
  return (
    <ul className="list">
      {items.map((e) => (
        <li key={e.slug} className="item">
          <p className="label">{e.meta} · {e.area}</p>
          <div>
            <h2 className="item-title">{e.title}</h2>
            <p className="item-text">{e.summary}</p>
          </div>
          <span className="tag">{e.status}</span>
        </li>
      ))}
    </ul>
  );
}
