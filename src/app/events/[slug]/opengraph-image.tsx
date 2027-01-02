import { getEvent } from "@/lib/data";
import { shareImage } from "@/lib/share";

export const alt = "Event";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getEvent((await params).slug);
  return shareImage({
    label: "Event",
    title: p?.title ?? "Tensact Labs",
    meta: p ? [p.dateLabel ?? p.date, p.city].filter(Boolean).join(" · ") : undefined,
    thumbnail: p?.image,
  });
}
