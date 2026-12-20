/** Page title with the last word in italic, matching the section headings. */
export function PageHeader({ label, title, intro }: { label: string; title: string; intro: string }) {
  const i = title.lastIndexOf(" ");
  const head = i > 0 ? title.slice(0, i) : "";
  const tail = i > 0 ? title.slice(i + 1) : title;
  return (
    <section className="sec first">
      <p className="label">{label}</p>
      <h1 className="serif h1">{head} <em>{tail}</em></h1>
      <p className="lede">{intro}</p>
    </section>
  );
}
