import { Reveal } from "@/components/motion/Reveal";
import Link from "next/link";
import { NewsCard } from "@/components/cards/NewsCard";
import { Heading } from "@/components/ui/Heading";
import { formatDate } from "@/lib/format";
import { getHomePage, getLatestNews } from "@/lib/data";
import { sanityImage } from "@/sanity/fetch";

/** Latest news: one featured post and a grid of the next four. */
export async function Insights() {
  const [{ insights }, posts] = await Promise.all([getHomePage(), getLatestNews(5)]);
  if (!posts.length) return null;
  const [first, ...rest] = posts;
  return (
    <section className="sec left" id="insights">
      <Heading title={insights.title} accent={insights.accent} />
      {insights.text && <p className="lede">{insights.text}</p>}
      <Reveal><Link href={`/news/${first.slug}`} className="feature-card">
        <span className="feature-media">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={sanityImage(first.banner, 1400)} alt="" />
        </span>
        <span className="feature-copy">
          <span className="card-meta">{first.category} · {formatDate(first.date)}</span>
          <span className="feature-title serif">{first.title}</span>
          <span className="card-text">{first.summary}</span>
          <span className="proj-go">Read more →</span>
        </span>
      </Link></Reveal>
      {rest.length > 0 && (
        <div className="card-grid news two">
          {rest.map((p) => <NewsCard key={p.slug} p={p} />)}
        </div>
      )}
      <Link href="/news" className="more-link">All news and notes →</Link>
    </section>
  );
}
