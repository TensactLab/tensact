import type { Metadata } from "next";

/** Metadata for a single news post, paper, or project. The share image comes from the route's opengraph-image.tsx. */
export function itemMetadata({ title, description, path, date }: { title: string; description: string; path: string; date?: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "article", title, description, url: path, publishedTime: date },
    twitter: { card: "summary_large_image", title, description },
  };
}
