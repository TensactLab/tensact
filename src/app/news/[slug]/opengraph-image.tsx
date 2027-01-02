import { getNewsPost } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { shareImage } from "@/lib/share";

export const alt = "News";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getNewsPost((await params).slug);
  return shareImage({
    label: "News",
    title: p?.title ?? "Tensact Labs",
    meta: p ? formatDate(p.date) : undefined,
    thumbnail: p?.banner,
  });
}
