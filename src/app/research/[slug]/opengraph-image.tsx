import { getResearchPaper } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { renderOgCard } from "@/lib/og";

export const alt = "Research paper";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getResearchPaper(slug);
  return renderOgCard({
    label: "Research paper",
    title: p?.title ?? "Tensact Labs",
    meta: p ? formatDate(p.date) : undefined,
    thumbnail: p?.thumbnail,
  });
}
