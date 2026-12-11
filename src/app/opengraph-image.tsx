import { HOME } from "@/content/home";
import { renderOgCard } from "@/lib/og";

export const alt = "Tensact Labs — Research and Technology";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgCard({ label: "Tensact Labs", title: HOME.hero.title, meta: "Research. Engineering. Innovation." });
}
