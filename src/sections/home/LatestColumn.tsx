import Link from "next/link";
import { Thumbnail } from "@/components/ui/Thumbnail";
import { formatDate } from "@/lib/format";

export interface LatestItem { key: string; href: string; title: string; thumbnail?: string; date?: string }

/** A column of the newest items. Pass `date` only where it should be shown. */
export function LatestColumn({ title, href, items }: { title: string; href: string; items: LatestItem[] }) {
  return (
    <div className="latest">
      <div className="latest-head">
        <h3 className="serif">{title}</h3>
        <Link href={href}>View all →</Link>
      </div>
      <ul>
        {items.map((i) => (
          <li key={i.key}>
            <Link href={i.href} className="latest-item">
              <Thumbnail src={i.thumbnail} />
              <span>
                {i.date && <time className="label" dateTime={i.date}>{formatDate(i.date)}</time>}
                <span className="latest-title">{i.title}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
