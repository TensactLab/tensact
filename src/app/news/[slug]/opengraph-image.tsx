import { getNewsPost } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { renderOgCard } from "@/lib/og";

export const alt = "News";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getNewsPost(slug);
  return renderOgCard({
    label: "News",
    title: p?.title ?? "Tensact Labs",
    meta: p ? formatDate(p.date) : undefined,
    thumbnail: p?.thumbnail,
  });
}
