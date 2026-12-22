import Link from "next/link";
import { notFound } from "next/navigation";
import { getLegalPage } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { PortableText } from "./PortableText";

export async function legalTitle(slug: string) {
  return (await getLegalPage(slug))?.title ?? "Legal";
}

/** Privacy, terms and cookie pages. Text comes from Sanity ("Legal page") or src/content/legal.ts. */
export async function LegalDocument({ slug }: { slug: string }) {
  const page = await getLegalPage(slug);
  if (!page) notFound();
  return (
    <>
    <div className="page-band" aria-hidden="true" style={{ backgroundImage: "url(/images/banners/ripple.png)" }} />
    <article className="article legal">
      <Link href="/" className="article-back">Back to Home</Link>
      <p className="label">Legal · Updated {formatDate(page.updated)}</p>
      <h1 className="serif article-title">{page.title}</h1>
      <div className="article-body"><PortableText value={page.body} /></div>
    </article>
    </>
  );
}
