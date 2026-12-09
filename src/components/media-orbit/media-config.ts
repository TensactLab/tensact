export type MediaItem = {
  id: string;
  label: string;
  /** Local video path. Leave undefined to show the built-in fallback visual. */
  src?: string;
};

export const MEDIA_INTERVAL_MS = 7000;

/** Add `src: "/videos/orbit/<file>.mp4"` to an item to play a 16:9 clip. Without `src` an animated pattern is shown. */
export const MEDIA_ITEMS: MediaItem[] = [
  { id: "research", label: "Research" },
  { id: "experiments", label: "Experiments" },
];
