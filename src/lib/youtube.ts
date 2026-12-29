import { YOUTUBE } from "@/config/site";

export interface Video { id: string; title: string; published?: string }

const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'");
/** New uploads appear within about five minutes. */
const FRESH = 300;
const UA = "Mozilla/5.0 (compatible; TensactSite/1.0; +https://tensact.zequel.xyz)";
const opts: RequestInit & { next?: { revalidate?: number; tags?: string[] } } = { headers: { "User-Agent": UA, "Accept-Language": "en" }, next: { revalidate: FRESH, tags: ["youtube"] } };

function parseFeed(xml: string, limit: number): Video[] {
  const out: Video[] = [];
  for (const entry of xml.split("<entry>").slice(1)) {
    const id = /<yt:videoId>([^<]+)<\/yt:videoId>/.exec(entry)?.[1];
    const title = /<title>([^<]*)<\/title>/.exec(entry)?.[1];
    const published = /<published>([^<]+)<\/published>/.exec(entry)?.[1];
    if (id && title) out.push({ id, title: decode(title), published });
    if (out.length >= limit) break;
  }
  return out;
}

async function text(url: string): Promise<string | null> {
  try { const r = await fetch(url, opts); return r.ok ? await r.text() : null; } catch { return null; }
}

/** The channel's ID, from the configured value or (if that fails) looked up from the @handle page. */
async function channelIds(): Promise<string[]> {
  const ids = [YOUTUBE.channelId];
  const html = await text(`https://www.youtube.com/${YOUTUBE.handle}`);
  const found = html && (/"channelId":"(UC[\w-]{22})"/.exec(html)?.[1] ?? /channel_id=(UC[\w-]{22})/.exec(html)?.[1] ?? /\/channel\/(UC[\w-]{22})/.exec(html)?.[1]);
  if (found && !ids.includes(found)) ids.push(found);
  return ids;
}

export interface VideoResult { videos: Video[]; source: string }

/**
 * Latest uploads of the channel. Tries, in order: the YouTube Data API (if YOUTUBE_API_KEY is set, the most reliable),
 * the channel's public RSS feed, the uploads-playlist RSS feed, then the channel's Videos page. Each step also tries the
 * channel ID found from the @handle, so a wrong ID in the config does not hide the videos. Refreshed every five minutes.
 */
export async function getChannelVideosDetailed(limit = 12): Promise<VideoResult> {
  const ids = await channelIds();

  const key = process.env.YOUTUBE_API_KEY;
  if (key) {
    for (const id of ids) {
      const body = await text(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=${limit}&playlistId=UU${id.slice(2)}&key=${key}`);
      if (body) {
        try {
          const j = JSON.parse(body) as { items?: { snippet: { title: string; publishedAt: string; resourceId: { videoId: string } } }[] };
          const v = (j.items ?? []).map((i) => ({ id: i.snippet.resourceId.videoId, title: i.snippet.title, published: i.snippet.publishedAt })).filter((x) => x.title !== "Private video" && x.title !== "Deleted video");
          if (v.length) return { videos: v.slice(0, limit), source: "youtube-api" };
        } catch { /* try the next source */ }
      }
    }
  }
  for (const id of ids) {
    for (const [label, url] of [["rss-channel", `https://www.youtube.com/feeds/videos.xml?channel_id=${id}`], ["rss-playlist", `https://www.youtube.com/feeds/videos.xml?playlist_id=UU${id.slice(2)}`]] as const) {
      const xml = await text(url);
      const v = xml ? parseFeed(xml, limit) : [];
      if (v.length) return { videos: v, source: label };
    }
  }
  // Last resort: read the channel's Videos page.
  const page = await text(`https://www.youtube.com/${YOUTUBE.handle}/videos`);
  if (page) {
    const seen = new Set<string>();
    const out: Video[] = [];
    for (const m of page.matchAll(/"videoRenderer":\{"videoId":"([\w-]{11})".*?"title":\{"runs":\[\{"text":"((?:[^"\\]|\\.)*)"/g)) {
      if (seen.has(m[1])) continue;
      seen.add(m[1]);
      try { out.push({ id: m[1], title: JSON.parse(`"${m[2]}"`) }); } catch { out.push({ id: m[1], title: m[2] }); }
      if (out.length >= limit) break;
    }
    if (out.length) return { videos: out, source: "channel-page" };
  }
  return { videos: [], source: "none" };
}

export async function getChannelVideos(limit = 12): Promise<Video[]> {
  return (await getChannelVideosDetailed(limit)).videos;
}
