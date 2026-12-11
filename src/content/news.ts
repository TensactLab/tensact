import type { NewsPost } from "@/lib/data/types";

export const NEWS_POSTS: NewsPost[] = [
  { slug: "news-1", thumbnail: "/images/thumbnails/news-1.svg", title: "News headline", category: "Announcements", date: "2026-12-10", summary: "A short excerpt from the story will appear here.", placeholder: true },
  { slug: "news-2", thumbnail: "/images/thumbnails/news-2.svg", title: "News headline", category: "Research notes", date: "2026-11-28", summary: "A short excerpt from the story will appear here.", placeholder: true },
  { slug: "news-3", thumbnail: "/images/thumbnails/news-3.svg", title: "News headline", category: "Engineering", date: "2026-11-05", summary: "A short excerpt from the story will appear here.", placeholder: true },
];
