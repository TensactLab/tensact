# Tensact Labs — Website

Single-page homepage for Tensact Labs, built with Next.js 15 (App Router), React 19, TypeScript, Chakra UI v2 + Emotion, and GSAP. No backend, auth, CMS, or environment variables.

## Install and run
```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm run build && npm start
```

## Deploy to Vercel
Push to GitHub, import the repo in Vercel, accept the Next.js defaults. No environment variables are needed.

## Replace the media orbit videos
1. No videos are bundled. Put short, muted-friendly MP4/WebM clips in `public/videos/orbit/`.
2. In `src/components/media-orbit/media-config.ts`, set `src` on each item, e.g. `src: "/videos/orbit/cryptography.mp4"`.
Items without `src` (or whose video fails) show a built-in animated fallback. The orbit is `aspect-ratio: 16 / 9` to match the supplied clips; change it in `globals.css` (`.orbit`, `.orbit-col`, `--h`) and `ConnectionLines.tsx` if you switch ratios.

## Replace team placeholders
Edit `TEAM` in `src/lib/constants.ts`. Members with `name`, `role`, `bio`, `x`, `linkedin` and `src` are clickable and open a profile modal; entries without a name stay as placeholders. Use square images in `public/images/team/`.

## Brand colors
Edit `src/theme/index.ts` (Chakra tokens) and the CSS variables at the top of `src/app/globals.css`.

## Layout notes
The desktop composition is driven by `--o` (orbit size) in `.stage`. `ConnectionLines` uses coordinates relative to the orbit, so lines scale with it. Below 900px the layout stacks and lines are hidden. Animations are disabled under `prefers-reduced-motion`.

## Pages
`/` Home, `/research` Research papers, `/projects` Project showcase, `/about` About (founder + contact), `/blog` Blog. Content for the list pages lives in `src/lib/content.ts` (placeholders for now).

## Illustrations
Drop files into `public/images/illustrations/` (svg, png, webp or jpg). They are detected by name at build time; until then a labelled placeholder shows.
Names: `approach`, `closing`, `research`, `projects`, `blog`, `about`, `project-1` … `project-4`. Line art on a white background works best (it is multiplied onto the page color).

## Globe hero
`src/components/globe/GlobeHero.tsx` draws the stippled globe on a canvas (no map library). Nigeria is the lime-filled country; drag sideways to look around, it eases back. The coastlines in `land.ts` are coarse, hand-authored outlines. For exact coastlines, replace the rings in `land.ts` with Natural Earth 110m land polygons (same "lon lat, …" format). Change the highlighted country by editing `NIGERIA` and `HOME` (centre lon/lat).
