/** Wave illustration across the full page width, fading out at the bottom, then the title (last word muted) and intro. */
export function PageHeader({ label, title, intro, crowd }: { label: string; title: string; intro: string; crowd?: boolean }) {
  const i = title.lastIndexOf(" ");
  const head = i > 0 ? title.slice(0, i) : "";
  const tail = i > 0 ? title.slice(i + 1) : title;
  return (
    <>
      <div className={`band page-band${crowd ? " crowd" : ""}`} aria-hidden="true" />
      <section className="sec page-head">
        <p className="label">{label}</p>
        <h1 className="serif h1">{head} <em>{tail}</em></h1>
        <p className="lede">{intro}</p>
      </section>
    </>
  );
}
