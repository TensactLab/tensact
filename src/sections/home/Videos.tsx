import { Reveal } from "@/components/motion/Reveal";
import { Heading } from "@/components/ui/Heading";
import { VideoGallery } from "@/components/video/VideoGallery";
import { YOUTUBE } from "@/config/site";
import { getChannelVideos } from "@/lib/youtube";

/** Latest uploads from the YouTube channel, playable on the page. New videos show up within minutes. */
export async function Videos() {
  const videos = await getChannelVideos(12);
  return (
    <section className="sec left" id="videos">
      <Heading title="From our channel," accent="watch it here." />
      <Reveal>
        {videos.length > 0
          ? <VideoGallery videos={videos} variant="section" />
          : <p className="lede left">Our latest videos are on <a href={YOUTUBE.url} target="_blank" rel="noopener noreferrer">YouTube</a>.</p>}
      </Reveal>
    </section>
  );
}
