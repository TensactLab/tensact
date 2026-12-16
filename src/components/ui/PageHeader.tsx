export function PageHeader({ label, title, intro }: { label: string; title: string; intro: string }) {
  return (
    <section className="sec first">
      <p className="label">{label}</p>
      <h1 className="serif h1">{title}</h1>
      <p className="lede">{intro}</p>
    </section>
  );
}
