import fs from "node:fs";
import path from "node:path";
import { renderOgCard } from "@/lib/og";

const MIME: Record<string, string> = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", gif: "image/gif" };
const headers = (type: string) => ({ "content-type": type, "cache-control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" });

/**
 * Share preview for a page. When the content has its own thumbnail, that image IS the preview (resized to 1200x630 for
 * Sanity images). Only content without a thumbnail gets the generated Tensact card.
 */
export async function shareImage(card: { label: string; title: string; meta?: string; thumbnail?: string; contain?: boolean }, useThumbnail = true) {
  const src = card.thumbnail;
  if (useThumbnail && src) {
    try {
      if (/^https?:\/\//.test(src)) {
        const u = new URL(src);
        if (u.hostname === "cdn.sanity.io") { u.searchParams.set("w", "1200"); u.searchParams.set("h", "630"); u.searchParams.set("fit", "crop"); u.searchParams.set("fm", "jpg"); u.searchParams.set("q", "82"); }
        const res = await fetch(u, { next: { revalidate: 3600 } });
        const type = res.headers.get("content-type")?.split(";")[0] ?? "";
        if (res.ok && /^image\/(png|jpe?g|gif)$/.test(type)) return new Response(await res.arrayBuffer(), { headers: headers(type) });
      } else {
        const ext = path.extname(src).slice(1).toLowerCase();
        if (MIME[ext] && ext !== "webp") return new Response(fs.readFileSync(path.join(process.cwd(), "public", src.replace(/^\//, ""))), { headers: headers(MIME[ext]) });
      }
    } catch { /* fall through to the generated card */ }
  }
  return renderOgCard(card);
}
