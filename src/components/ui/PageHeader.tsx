import { Illustration } from "./Illustration";

export function PageHeader({ label, title, intro, art }: { label: string; title: string; intro: string; art: string }) {
  return (
    <>
      <section className="sec first">
        <p className="label">{label}</p>
        <h1 className="serif h1">{title}</h1>
        <p className="lede">{intro}</p>
      </section>
      <div className="art">
        <Illustration name={art} ratio="16 / 5" />
      </div>
    </>
  );
}
