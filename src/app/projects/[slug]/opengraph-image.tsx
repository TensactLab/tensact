import { getProject } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { renderOgCard } from "@/lib/og";

export const alt = "Project";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProject(slug);
  return renderOgCard({
    label: "Project",
    title: p?.title ?? "Tensact Labs",
    meta: p?.area,
    thumbnail: p?.thumbnail,
  });
}
