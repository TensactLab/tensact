import { YOUTUBE } from "@/config/site";

export interface Video { id: string; title: string }

const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'");

/**
 * Latest videos of the channel, read from YouTube's public RSS feed (no API key).
 * Cached for an hour. If YouTube cannot be reached, an empty list is returned and the menu shows a plain link instead.
 */
export async function getChannelVideos(limit = 12): Promise<Video[]> {
  try {
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE.channelId}`, { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    const xml = await res.text();
    const videos: Video[] = [];
    for (const entry of xml.split("<entry>").slice(1)) {
      const id = /<yt:videoId>([^<]+)<\/yt:videoId>/.exec(entry)?.[1];
      const title = /<title>([^<]*)<\/title>/.exec(entry)?.[1];
      if (id && title) videos.push({ id, title: decode(title) });
      if (videos.length >= limit) break;
    }
    return videos;
  } catch {
    return [];
  }
}
