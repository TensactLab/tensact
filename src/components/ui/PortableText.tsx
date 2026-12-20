import type { ReactNode } from "react";
import type { Body, PortableBlock } from "@/lib/data/types";
import { sanityImage } from "@/sanity/fetch";

interface Span { _type: "span"; text: string; marks?: string[] }
interface Block extends PortableBlock { style?: string; listItem?: "bullet" | "number"; children?: Span[]; markDefs?: { _key: string; _type: string; href?: string }[] }

/** Plain strings become paragraphs; a string starting with "## " becomes a heading. */
function normalise(body: Body): PortableBlock[] {
  return (body as (string | PortableBlock)[]).map((b, i) =>
    typeof b === "string"
      ? { _type: "block", _key: `s${i}`, style: b.startsWith("## ") ? "h2" : "normal", children: [{ _type: "span", text: b.replace(/^## /, "") }], markDefs: [] }
      : b,
  );
}

function inline(block: Block): ReactNode[] {
  return (block.children ?? []).map((span, i) => {
    let node: ReactNode = span.text;
    for (const mark of span.marks ?? []) {
      const def = block.markDefs?.find((d) => d._key === mark);
      if (def?._type === "link" && def.href) {
        const external = /^https?:\/\//.test(def.href);
        node = <a href={def.href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{node}</a>;
      } else if (mark === "strong") node = <strong>{node}</strong>;
      else if (mark === "em") node = <em>{node}</em>;
      else if (mark === "code") node = <code>{node}</code>;
    }
    return <span key={i}>{node}</span>;
  });
}

/** Small Portable Text renderer: paragraphs, headings, quotes, lists, links, bold/italic/code, images. */
export function PortableText({ value }: { value: Body }) {
  const blocks = normalise(value) as Block[];
  const out: ReactNode[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    const key = b._key ?? String(i);
    if (b._type === "image" && typeof b.url === "string") {
      out.push(
        <figure key={key} className="pt-figure">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={sanityImage(b.url, 1400)} alt={typeof b.alt === "string" ? b.alt : ""} loading="lazy" />
          {typeof b.caption === "string" && b.caption && <figcaption>{b.caption}</figcaption>}
        </figure>,
      );
    } else if (b._type === "block" && b.listItem) {
      const kind = b.listItem;
      const items: Block[] = [];
      while (i < blocks.length && (blocks[i] as Block).listItem === kind) items.push(blocks[i++] as Block);
      i--;
      const Tag = kind === "number" ? "ol" : "ul";
      out.push(<Tag key={key} className="pt-list">{items.map((li, j) => <li key={li._key ?? j}>{inline(li)}</li>)}</Tag>);
    } else if (b._type === "block") {
      const style = b.style ?? "normal";
      if (style === "h2" || style === "h3" || style === "h4") {
        const H = style;
        out.push(<H key={key} className="article-h">{inline(b)}</H>);
      } else if (style === "blockquote") out.push(<blockquote key={key} className="pt-quote">{inline(b)}</blockquote>);
      else out.push(<p key={key}>{inline(b)}</p>);
    }
  }
  return <>{out}</>;
}
