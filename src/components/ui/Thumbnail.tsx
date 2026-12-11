/** Square-ish thumbnail; shows a quiet placeholder until a real image is provided. */
export function Thumbnail({ src, alt = "" }: { src?: string; alt?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  if (src) return <img className="thumb" src={src} alt={alt} loading="lazy" />;
  return <div className="thumb thumb-empty" aria-hidden="true" />;
}
