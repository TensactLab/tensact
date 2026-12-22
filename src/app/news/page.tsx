import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { SearchableGrid } from "@/components/ui/SearchableGrid";
import { getNewsPosts } from "@/lib/data";

export const metadata: Metadata = { title: "News" };

export default async function NewsPage() {
  const posts = await getNewsPosts();
  return (
    <>
      <PageHeader label="News" title="News" intro="Announcements, research notes, and engineering updates from Tensact Labs." scene="wave" seed={7} />
      <section className="browse">
        <SearchableGrid kind="news" label="Search news" items={posts.map((p) => ({ slug: p.slug, title: p.title, summary: p.summary, category: p.category, date: p.date, banner: p.banner }))} />
      </section>
    </>
  );
}
