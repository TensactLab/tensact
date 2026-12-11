export function Principles({ items }: { items: string[] }) {
  return (
    <ul className="principles">
      {items.map((p) => <li key={p}>{p}</li>)}
    </ul>
  );
}
