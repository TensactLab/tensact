import Link from "next/link";
import { Thumbnail } from "./Thumbnail";

export interface ListItem {
  key: string;
  href: string;
  meta: string;
  title: string;
  summary: string;
  tag?: string;
  thumbnail?: string;
}

export function EntryList({ items, thumbnails = false }: { items: ListItem[]; thumbnails?: boolean }) {
  return (
    <ul className="list">
      {items.map((e) => (
        <li key={e.key} className={thumbnails ? "item has-thumb" : "item"}>
          {thumbnails && (
            <Link href={e.href} tabIndex={-1} aria-hidden="true"><Thumbnail src={e.thumbnail} /></Link>
          )}
          <div>
            <p className="label">{e.meta}</p>
            <h2 className="item-title"><Link href={e.href}>{e.title}</Link></h2>
            <p className="item-text">{e.summary}</p>
          </div>
          {e.tag && <span className="tag">{e.tag}</span>}
        </li>
      ))}
    </ul>
  );
}
