import type { Metadata } from "next";
import { EntryList } from "@/components/ui/EntryList";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatDate } from "@/lib/format";
import { getNewsPosts } from "@/lib/data";

export const metadata: Metadata = { title: "News" };

export default async function NewsPage() {
  const posts = await getNewsPosts();
  return (
    <>
      <PageHeader label="News" title="News" intro="Announcements, research notes, and engineering updates from Tensact Labs." art="news" />
      <EntryList thumbnails items={posts.map((p) => ({ key: p.slug, href: `/news/${p.slug}`, thumbnail: p.thumbnail, meta: `${formatDate(p.date)} · ${p.category}`, title: p.title, summary: p.summary, tag: p.placeholder ? "Placeholder" : undefined }))} />
    </>
  );
}
