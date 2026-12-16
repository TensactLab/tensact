import { YOUTUBE } from "@/config/site";
import type { Video } from "@/lib/youtube";

/** Latest channel videos in a row that scrolls sideways. Without videos, a plain link to the channel. */
export function MenuVideos({ videos, onNavigate }: { videos: Video[]; onNavigate?: () => void }) {
  return (
    <section className="mo-videos" aria-label="Videos from our YouTube channel">
      <div className="mo-videos-head">
        <p className="label">Latest videos</p>
        <a href={YOUTUBE.url} target="_blank" rel="noopener noreferrer" onClick={onNavigate}>Watch on YouTube ↗</a>
      </div>
      {videos.length > 0 && (
        <ul className="video-row">
          {videos.map((v) => (
            <li key={v.id}>
              <a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer" className="video">
                <span className="video-thumb">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" loading="lazy" />
                  <span className="video-play" aria-hidden="true">▶</span>
                </span>
                <span className="video-title">{v.title}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
