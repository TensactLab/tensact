# Tensact Lab — Website (frontend)

Next.js 15 (App Router) · React 19 · TypeScript · Chakra UI (provider only) · GSAP · plain CSS modules in `src/styles`.
No backend, auth, or CMS is implemented. The code is organised so a CMS can be added later without touching the UI.

## Run
```bash
npm install
npm run dev          # http://localhost:3000
npm run typecheck
npm run build && npm start
```
Deploy on Vercel with the Next.js defaults (no environment variables).

## Structure
```
src/
  app/                 Routes only: /, /research, /projects, /about, /news (+ /blog redirects to /news)
  sections/home/       One file per landing-page section (Hero, FocusStrip, WhatWeDo, Approach, InsideLab, Closing)
  components/
    layout/            SiteHeader (floating, rounded), SiteFooter
    globe/             Globe (canvas orb), world.ts (country data loader), fallback-land.ts
    ui/                Illustration, PageHeader, EntryList
  config/              site.ts (name, nav), globe.ts (highlighted country, home view)
  content/             Placeholder content (TypeScript). The CMS will replace this.
  lib/data/         types.ts + index.ts: async getters every page uses (the CMS swap point)
  styles/              tokens, typography, header, ui, globe, home, pages, footer
  hooks/ theme/ types/
```

## Preparing for a CMS
Pages never import from `src/content` directly. They call `getResearchPapers()`, `getProjects()`, `getNewsPosts()`, `getHomeContent()`, etc. from `src/lib/data`. When you pick a CMS, change those function bodies to fetch from it and return the same types (`types.ts`). Nothing else changes.

## Landing globe
`Globe` draws an orthographic orb with a 10° grid and every country border, using Natural Earth data from the `world-atlas` package (loaded lazily). Nigeria is filled with the accent colour and labelled; drag sideways to look around and it eases back. To highlight another country, change `GLOBE.highlight` / `GLOBE.home` in `src/config/globe.ts`. If the data cannot load, a coarse built-in outline is used.

## Illustrations
Drop files in `public/images/illustrations/` named `area-1` … `area-6` (What we do), `approach`, `closing`, `research`, `projects`, `news`, `about`, `project-1` … `project-4` (svg, png, webp or jpg). Until then a labelled placeholder is shown.


## Brand colours
`src/styles/tokens.css` and `src/theme/index.ts`.

## Upgrading an existing repo
Some files from earlier versions are included as empty "deprecated" stubs so an old checkout still builds when the zip is copied over it. They are safe to delete (commands below).
Copying a new zip over an old checkout leaves deleted files behind. Remove the leftovers from earlier versions:
```bash
git rm -rf src/components/sections src/components/visual src/app/blog src/app/globals.css
git rm -f src/lib/content.ts src/lib/constants.ts src/components/layout/Navbar.tsx src/components/layout/Footer.tsx
git rm -f src/components/globe/GlobeHero.tsx src/components/globe/geo.ts src/components/globe/land.ts src/components/ui/Reveal.tsx
git rm -f public/videos/orbit/*.mp4
```

## Partners section
`src/sections/home/Partners.tsx` + `PartnersShowcase.tsx`. Data: `src/content/partners.ts` (name, optional `logo`, quote, author, role). Add logos in `public/images/partners/`. Logos loop upward; the one in the centre row shows its note.

## Accent colour
The UI accent is black (`--accent` in `src/styles/tokens.css`). The brand lime is still defined as `--lime` if you want to bring it back.

## Logo
`public/images/brand/logo.svg` (also used as the favicon at `src/app/icon.svg`). Rendered with the "Tensact Lab" wordmark by `src/components/layout/Logo.tsx`.

## Latest items
Inside the lab shows the newest research papers, projects, and news (thumbnail, title, and date for papers and news). Items are sorted by `date` in `src/lib/data`; add `thumbnail` paths to content entries to replace the placeholder boxes.

## Team and socials
Team members live in `src/content/about.ts` (`team`). Company social links live in `SOCIALS` in `src/config/site.ts` and appear in the menu, footer, and contact section. If your repo still has the old video frame, you can delete `src/components/media-orbit` and `src/styles/media-orbit.css`.

## Social previews (Open Graph)
- Site-wide preview: `src/app/opengraph-image.tsx` (logo, tagline).
- Every news post, research paper, and project has its own page (`/news/[slug]`, `/research/[slug]`, `/projects/[slug]`) with title, description, canonical URL, and a generated 1200×630 share image (`opengraph-image.tsx` beside each page) that uses the item's `thumbnail` when it has one.
- Set `NEXT_PUBLIC_SITE_URL` in Vercel to your custom domain so share links resolve to absolute URLs (it defaults to the Vercel production URL).
- Test with the LinkedIn Post Inspector, the Facebook Sharing Debugger, or WhatsApp/Telegram.
