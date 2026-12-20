import type { Heading as HeadingData } from "@/lib/data/types";

/** Serif section heading: regular text followed by an italic accent, as in "Latest <em>projects.</em>". */
export function Heading({ title, accent, as: Tag = "h2", className = "h2" }: Pick<HeadingData, "title" | "accent"> & { as?: "h1" | "h2" | "h3"; className?: string }) {
  return (
    <Tag className={`serif ${className}`}>
      {title} <em>{accent}</em>
    </Tag>
  );
}
