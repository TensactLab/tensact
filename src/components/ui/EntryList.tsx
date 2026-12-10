export interface ListItem {
  key: string;
  meta: string;
  title: string;
  summary: string;
  tag?: string;
}

export function EntryList({ items }: { items: ListItem[] }) {
  return (
    <ul className="list">
      {items.map((e) => (
        <li key={e.key} className="item">
          <p className="label">{e.meta}</p>
          <div>
            <h2 className="item-title">{e.title}</h2>
            <p className="item-text">{e.summary}</p>
          </div>
          {e.tag && <span className="tag">{e.tag}</span>}
        </li>
      ))}
    </ul>
  );
}
