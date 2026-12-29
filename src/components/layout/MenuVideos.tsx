import { YOUTUBE } from "@/config/site";
import type { Video } from "@/lib/youtube";
import { VideoGallery } from "@/components/video/VideoGallery";

/** Latest channel videos in a row that scrolls sideways. Without videos, a plain link to the channel. */
export function MenuVideos({ videos, onNavigate }: { videos: Video[]; onNavigate?: () => void }) {
  return (
    <section className="mo-videos" aria-label="Videos from our YouTube channel">
      <div className="mo-videos-head">
        <p className="label">Latest videos</p>
        <a href={YOUTUBE.url} target="_blank" rel="noopener noreferrer" onClick={onNavigate}>Watch on YouTube</a>
      </div>
      {videos.length > 0 && <VideoGallery videos={videos} variant="menu" />}
    </section>
  );
}
