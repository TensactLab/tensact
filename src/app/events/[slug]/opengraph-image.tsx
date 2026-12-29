import { getEvent } from "@/lib/data";
import { renderOgCard } from "@/lib/og";

export const alt = "Event";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const e = await getEvent((await params).slug);
  return renderOgCard({
    label: "Event",
    title: e?.title ?? "Tensact Labs",
    meta: e ? [e.dateLabel ?? e.date, e.city].filter(Boolean).join(" · ") : undefined,
    thumbnail: e?.image,
  });
}
