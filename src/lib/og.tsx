import { ImageResponse } from "next/og";
import fs from "node:fs";
import path from "node:path";

const MIME: Record<string, string> = { svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp" };

function dataUri(publicPath: string): string | undefined {
  try {
    const rel = publicPath.replace(/^\//, "");
    const ext = path.extname(rel).slice(1).toLowerCase();
    const buf = fs.readFileSync(path.join(process.cwd(), "public", rel));
    return `data:${MIME[ext] ?? "image/png"};base64,${buf.toString("base64")}`;
  } catch {
    return undefined;
  }
}

/** Remote images (Sanity CDN, https) are fetched and inlined, because the card renderer cannot read web addresses by itself. */
async function remoteUri(url: string): Promise<string | undefined> {
  try {
    const u = new URL(url);
    if (u.hostname === "cdn.sanity.io") { u.searchParams.set("w", "800"); u.searchParams.set("h", "1004"); u.searchParams.set("fit", "crop"); u.searchParams.set("fm", "jpg"); } // JPEG: the renderer cannot decode WebP
    const res = await fetch(u, { next: { revalidate: 3600 } });
    if (!res.ok) return undefined;
    const type = res.headers.get("content-type")?.split(";")[0] ?? "image/png";
    if (!/^image\/(png|jpe?g|gif|svg\+xml)$/.test(type)) return undefined;
    return `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
  } catch { return undefined; }
}

/** 1200×630 share card: brand, label, title, optional date, and an image (or the logo). `contain` keeps logos uncropped. */
export async function renderOgCard({ label, title, meta, thumbnail, contain = false }: { label: string; title: string; meta?: string; thumbnail?: string; contain?: boolean }) {
  const logo = dataUri("images/brand/logo.svg");
  const art = (thumbnail && (/^https?:\/\//.test(thumbnail) ? await remoteUri(thumbnail) : dataUri(thumbnail))) || logo;
  const hasThumb = Boolean(thumbnail && art && art !== logo);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#F4F3EE", color: "#101110", padding: 64, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, paddingRight: 48 }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {logo && <img src={logo} width={56} height={56} alt="" />}
            <div style={{ display: "flex", marginLeft: 16, fontSize: 34 }}>Tensact Lab</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 24, color: "#4a4d49", textTransform: "uppercase", letterSpacing: 2 }}>{label}</div>
            <div style={{ display: "flex", marginTop: 20, fontSize: 62, lineHeight: 1.1, maxHeight: 280, overflow: "hidden" }}>{title}</div>
          </div>
          <div style={{ display: "flex", fontSize: 26, color: "#4a4d49" }}>{meta ?? " "}</div>
        </div>
        {art && (
          <div style={{ display: "flex", width: 400, height: 502, background: "#E7E6E0", alignItems: "center", justifyContent: "center" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={art} width={hasThumb && !contain ? 400 : 300} height={hasThumb && !contain ? 502 : 300} style={{ objectFit: hasThumb && !contain ? "cover" : "contain" }} alt="" />
          </div>
        )}
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
