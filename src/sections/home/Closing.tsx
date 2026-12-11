import Link from "next/link";
import { Illustration } from "@/components/ui/Illustration";
import { getHomeContent } from "@/lib/data";

export async function Closing() {
  const { closing } = await getHomeContent();
  return (
    <>
      <section className="sec">
        <p className="label">{closing.label}</p>
        <h2 className="serif h2">{closing.title}</h2>
        <p className="lede">{closing.lede}</p>
        <div className="btns"><Link href="/about" className="btn">{closing.cta}</Link></div>
      </section>
      <div className="art fade"><Illustration name="closing" ratio="16 / 9" alt="A fractured cube connected to the world by circuit lines" /></div>
    </>
  );
}
