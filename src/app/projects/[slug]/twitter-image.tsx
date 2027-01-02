import { getProject } from "@/lib/data";
import { shareImage } from "@/lib/share";

export const alt = "Project";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProject((await params).slug);
  return shareImage({
    label: "Project",
    title: p?.title ?? "Tensact Labs",
    meta: p?.area,
    thumbnail: p?.banner ?? p?.logo,
    contain: !p?.banner,
  }, Boolean(p?.banner));
}
