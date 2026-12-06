import fs from "node:fs";
import path from "node:path";

const EXTENSIONS = ["svg", "png", "webp", "jpg", "jpeg"];

/**
 * Drop a file named `<name>.svg|png|webp|jpg` into public/images/illustrations/ and it
 * is picked up automatically at build time. Until then a labelled placeholder is shown.
 */
export function Illustration({ name, ratio = "16 / 6", alt = "" }: { name: string; ratio?: string; alt?: string }) {
  const dir = path.join(process.cwd(), "public", "images", "illustrations");
  const ext = EXTENSIONS.find((e) => fs.existsSync(path.join(dir, `${name}.${e}`)));

  if (ext) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="illus" src={`/images/illustrations/${name}.${ext}`} alt={alt} loading="lazy" />;
  }
  return (
    <div className="illus-slot" style={{ aspectRatio: ratio }} role="img" aria-label={`Illustration placeholder: ${name}`}>
      <span>
        Illustration slot: {name}
        <br />
        public/images/illustrations/{name}.png
      </span>
    </div>
  );
}
